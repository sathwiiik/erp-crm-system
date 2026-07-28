import { getDatabase } from '../../database/connection';
import { generateId, generateChallanNumber, timestamp } from '../../shared/utils';
import { SalesChallan, ChallanItem, PaginatedResponse, ChallanStatus } from '../../shared/types';
import { AppError } from '../../shared/errors';
import { CreateChallanInput } from './schemas';

function rowToChallan(row: any): SalesChallan {
  return {
    id: row.id,
    challanNumber: row.challan_number,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerMobile: row.customer_mobile,
    customerAddress: row.customer_address,
    customerBusiness: row.customer_business,
    totalQuantity: row.total_quantity,
    totalAmount: row.total_amount,
    status: row.status,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToItem(row: any): ChallanItem {
  return {
    id: row.id,
    challanId: row.challan_id,
    productId: row.product_id,
    productName: row.product_name,
    productSku: row.product_sku,
    unitPrice: row.unit_price,
    quantity: row.quantity,
    total: row.total,
  };
}

export class ChallanRepository {
  findAll(
    page: number,
    limit: number,
    filters?: { status?: ChallanStatus; customerId?: string }
  ): PaginatedResponse<SalesChallan> {
    const db = getDatabase();
    const offset = (page - 1) * limit;

    let where = 'WHERE 1=1';
    const params: any[] = [];

    if (filters?.status) {
      where += ' AND sc.status = ?';
      params.push(filters.status);
    }
    if (filters?.customerId) {
      where += ' AND sc.customer_id = ?';
      params.push(filters.customerId);
    }

    const baseQuery = `FROM sales_challans sc LEFT JOIN customers c ON sc.customer_id = c.id ${where}`;
    const selectQuery = `SELECT sc.*, c.name as customer_name ${baseQuery} ORDER BY sc.created_at DESC LIMIT ? OFFSET ?`;
    const countQuery = `SELECT COUNT(*) as total ${baseQuery}`;

    const { total } = db.prepare(countQuery).get(...params) as any;

    params.push(limit, offset);
    const rows = db.prepare(selectQuery).all(...params) as any[];

    return {
      data: rows.map(rowToChallan),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  findById(id: string): SalesChallan | null {
    const db = getDatabase();
    const row = db.prepare(`
      SELECT sc.*, c.name as customer_name, c.mobile as customer_mobile,
             c.address as customer_address, c.business_name as customer_business
      FROM sales_challans sc
      LEFT JOIN customers c ON sc.customer_id = c.id
      WHERE sc.id = ?
    `).get(id) as any;

    if (!row) return null;

    const items = db.prepare('SELECT * FROM sales_challan_items WHERE challan_id = ?').all(id) as any[];

    return {
      ...rowToChallan(row),
      items: items.map(rowToItem),
    };
  }

  create(input: CreateChallanInput, userId: string): SalesChallan {
    const db = getDatabase();

    const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(input.customerId);
    if (!customer) throw AppError.notFound('Customer', input.customerId);

    const challanId = generateId();
    const challanNumber = generateChallanNumber();
    let totalQty = 0;
    let totalAmt = 0;

    for (const item of input.items) {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId) as any;
      if (!product) throw AppError.notFound('Product', item.productId);

      if (input.status === 'Confirmed' && product.current_stock < item.quantity) {
        throw AppError.badRequest(
          `Insufficient stock for "${product.name}". Available: ${product.current_stock}, Required: ${item.quantity}`
        );
      }

      totalQty += item.quantity;
      totalAmt += product.unit_price * item.quantity;
    }

    const createFn = db.transaction(() => {
      db.prepare(`
        INSERT INTO sales_challans (id, challan_number, customer_id, total_quantity, total_amount, status, created_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(challanId, challanNumber, input.customerId, totalQty, totalAmt, input.status, userId, timestamp(), timestamp());

      for (const item of input.items) {
        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId) as any;
        const lineTotal = product.unit_price * item.quantity;

        db.prepare(`
          INSERT INTO sales_challan_items (id, challan_id, product_id, product_name, product_sku, unit_price, quantity, total)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(generateId(), challanId, product.id, product.name, product.sku, product.unit_price, item.quantity, lineTotal);

        if (input.status === 'Confirmed') {
          const newStock = product.current_stock - item.quantity;
          db.prepare("UPDATE products SET current_stock = ?, updated_at = datetime('now') WHERE id = ?")
            .run(newStock, product.id);

          db.prepare(`
            INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by, created_at)
            VALUES (?, ?, ?, 'OUT', ?, ?, ?)
          `).run(generateId(), product.id, item.quantity, `Challan ${challanNumber}`, userId, timestamp());
        }
      }
    });

    createFn();
    return this.findById(challanId)!;
  }

  updateStatus(id: string, newStatus: 'Confirmed' | 'Cancelled', userId: string): SalesChallan {
    const db = getDatabase();
    const challan = this.findById(id);
    if (!challan) throw AppError.notFound('Challan', id);

    if (challan.status === 'Cancelled') {
      throw AppError.badRequest('Cannot change status of a cancelled challan');
    }
    if (challan.status === 'Confirmed' && newStatus === 'Confirmed') {
      throw AppError.badRequest('Challan is already confirmed');
    }

    const updateFn = db.transaction(() => {
      if (newStatus === 'Confirmed') {
        for (const item of challan.items!) {
          const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId) as any;
          if (product.current_stock < item.quantity) {
            throw new Error(
              `Insufficient stock for "${item.productName}". Available: ${product.current_stock}, Needed: ${item.quantity}`
            );
          }
        }
        for (const item of challan.items!) {
          const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId) as any;
          db.prepare("UPDATE products SET current_stock = ?, updated_at = datetime('now') WHERE id = ?")
            .run(product.current_stock - item.quantity, item.productId);
          db.prepare(`
            INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by, created_at)
            VALUES (?, ?, ?, 'OUT', ?, ?, ?)
          `).run(generateId(), item.productId, item.quantity, `Challan ${challan.challanNumber}`, userId, timestamp());
        }
      }

      if (newStatus === 'Cancelled' && challan.status === 'Confirmed') {
        for (const item of challan.items!) {
          const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.productId) as any;
          db.prepare("UPDATE products SET current_stock = ?, updated_at = datetime('now') WHERE id = ?")
            .run(product.current_stock + item.quantity, item.productId);
          db.prepare(`
            INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by, created_at)
            VALUES (?, ?, ?, 'IN', ?, ?, ?)
          `).run(generateId(), item.productId, item.quantity, `Challan ${challan.challanNumber} cancelled`, userId, timestamp());
        }
      }

      db.prepare("UPDATE sales_challans SET status = ?, updated_at = datetime('now') WHERE id = ?")
        .run(newStatus, id);
    });

    try {
      updateFn();
    } catch (e: any) {
      throw AppError.badRequest(e.message);
    }

    return this.findById(id)!;
  }
}

export const challanRepository = new ChallanRepository();
