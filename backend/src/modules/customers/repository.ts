import { getDatabase } from '../../database/connection';
import { generateId, timestamp } from '../../shared/utils';
import { Customer, PaginatedResponse, CustomerStatus, CustomerType } from '../../shared/types';
import { AppError } from '../../shared/errors';
import { CreateCustomerInput, UpdateCustomerInput } from './schemas';

function rowToCustomer(row: any): Customer {
  return {
    id: row.id,
    name: row.name,
    mobile: row.mobile,
    email: row.email,
    businessName: row.business_name,
    gstNumber: row.gst_number,
    customerType: row.customer_type,
    address: row.address,
    status: row.status,
    followUpDate: row.follow_up_date,
    notes: row.notes,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class CustomerRepository {
  findAll(
    page: number,
    limit: number,
    filters?: { search?: string; status?: CustomerStatus; type?: CustomerType }
  ): PaginatedResponse<Customer> {
    const db = getDatabase();
    const offset = (page - 1) * limit;

    let where = 'WHERE 1=1';
    const params: any[] = [];

    if (filters?.search) {
      where += ' AND (name LIKE ? OR mobile LIKE ? OR email LIKE ? OR business_name LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s, s, s);
    }
    if (filters?.status) {
      where += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters?.type) {
      where += ' AND customer_type = ?';
      params.push(filters.type);
    }

    const countParams = [...params];
    const { total } = db.prepare(`SELECT COUNT(*) as total FROM customers ${where}`).get(...countParams) as any;

    params.push(limit, offset);
    const rows = db.prepare(`SELECT * FROM customers ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params) as any[];

    return {
      data: rows.map(rowToCustomer),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  findById(id: string): Customer | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(id) as any;
    return row ? rowToCustomer(row) : null;
  }

  create(input: CreateCustomerInput, createdBy: string): Customer {
    const db = getDatabase();
    const id = generateId();
    const now = timestamp();

    db.prepare(`
      INSERT INTO customers (id, name, mobile, email, business_name, gst_number, customer_type, address, follow_up_date, notes, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, input.name, input.mobile, input.email ?? null,
      input.businessName ?? null, input.gstNumber ?? null,
      input.customerType, input.address ?? null,
      input.followUpDate ?? null, input.notes ?? null,
      createdBy, now, now
    );

    return this.findById(id)!;
  }

  update(id: string, input: UpdateCustomerInput): Customer {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) throw AppError.notFound('Customer', id);

    const fields: string[] = [];
    const values: any[] = [];

    const map: Record<string, string> = {
      name: 'name', mobile: 'mobile', email: 'email',
      businessName: 'business_name', gstNumber: 'gst_number',
      customerType: 'customer_type', address: 'address',
      status: 'status', followUpDate: 'follow_up_date', notes: 'notes',
    };

    for (const [key, col] of Object.entries(map)) {
      if ((input as any)[key] !== undefined) {
        fields.push(`${col} = ?`);
        values.push((input as any)[key]);
      }
    }

    if (fields.length === 0) return existing;

    fields.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE customers SET ${fields.join(', ')} WHERE id = ?`).run(...values);

    return this.findById(id)!;
  }

  addNote(id: string, noteText: string, userId: string, username: string): Customer {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) throw AppError.notFound('Customer', id);

    const timeLabel = new Date().toISOString().slice(0, 16);
    const newEntry = `[${timeLabel}] ${username}: ${noteText}`;
    const updatedNotes = existing.notes ? `${existing.notes}\n${newEntry}` : newEntry;

    db.prepare("UPDATE customers SET notes = ?, updated_at = datetime('now') WHERE id = ?").run(updatedNotes, id);

    return this.findById(id)!;
  }
}

export const customerRepository = new CustomerRepository();
