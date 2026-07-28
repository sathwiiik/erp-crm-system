import { getDatabase } from '../../database/connection';
import { generateId, timestamp } from '../../shared/utils';
import { Product, StockMovement, PaginatedResponse } from '../../shared/types';
import { AppError } from '../../shared/errors';
import { CreateProductInput, UpdateProductInput, StockMovementInput } from './schemas';

function rowToProduct(row: any): Product {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    category: row.category,
    unitPrice: row.unit_price,
    currentStock: row.current_stock,
    minStockAlert: row.min_stock_alert,
    location: row.location,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function rowToMovement(row: any): StockMovement {
  return {
    id: row.id,
    productId: row.product_id,
    quantityChanged: row.quantity_changed,
    movementType: row.movement_type,
    reason: row.reason,
    createdBy: row.created_by,
    createdByName: row.created_by_name,
    createdAt: row.created_at,
  };
}

export class ProductRepository {
  findAll(
    page: number,
    limit: number,
    filters?: { search?: string; category?: string }
  ): PaginatedResponse<Product> {
    const db = getDatabase();
    const offset = (page - 1) * limit;

    let where = 'WHERE 1=1';
    const params: any[] = [];

    if (filters?.search) {
      where += ' AND (name LIKE ? OR sku LIKE ?)';
      const s = `%${filters.search}%`;
      params.push(s, s);
    }
    if (filters?.category) {
      where += ' AND category = ?';
      params.push(filters.category);
    }

    const countParams = [...params];
    const { total } = db.prepare(`SELECT COUNT(*) as total FROM products ${where}`).get(...countParams) as any;

    params.push(limit, offset);
    const rows = db.prepare(`SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params) as any[];

    return {
      data: rows.map(rowToProduct),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  getCategories(): string[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT DISTINCT category FROM products ORDER BY category').all() as any[];
    return rows.map((r: any) => r.category);
  }

  findById(id: string): Product | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
    return row ? rowToProduct(row) : null;
  }

  findBySku(sku: string): Product | null {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM products WHERE sku = ?').get(sku) as any;
    return row ? rowToProduct(row) : null;
  }

  create(input: CreateProductInput, createdBy: string): Product {
    const db = getDatabase();

    if (this.findBySku(input.sku)) {
      throw AppError.conflict('Product with this SKU already exists');
    }

    const id = generateId();
    const now = timestamp();

    db.prepare(`
      INSERT INTO products (id, name, sku, category, unit_price, current_stock, min_stock_alert, location, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, input.name, input.sku, input.category,
      input.unitPrice, input.currentStock, input.minStockAlert,
      input.location ?? null, createdBy, now, now
    );

    if (input.currentStock > 0) {
      db.prepare(`
        INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by, created_at)
        VALUES (?, ?, ?, 'IN', 'Initial stock', ?, ?)
      `).run(generateId(), id, input.currentStock, createdBy, now);
    }

    return this.findById(id)!;
  }

  update(id: string, input: UpdateProductInput): Product {
    const db = getDatabase();
    const existing = this.findById(id);
    if (!existing) throw AppError.notFound('Product', id);

    if (input.sku && input.sku !== existing.sku && this.findBySku(input.sku)) {
      throw AppError.conflict('Product with this SKU already exists');
    }

    const fields: string[] = [];
    const values: any[] = [];

    const map: Record<string, string> = {
      name: 'name', sku: 'sku', category: 'category',
      unitPrice: 'unit_price', minStockAlert: 'min_stock_alert', location: 'location',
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

    db.prepare(`UPDATE products SET ${fields.join(', ')} WHERE id = ?`).run(...values);
    return this.findById(id)!;
  }

  updateStock(productId: string, input: StockMovementInput, userId: string): Product {
    const db = getDatabase();
    const product = this.findById(productId);
    if (!product) throw AppError.notFound('Product', productId);

    const delta = input.movementType === 'IN' ? input.quantity : -input.quantity;
    const newStock = product.currentStock + delta;

    if (newStock < 0) {
      throw AppError.badRequest(
        `Insufficient stock. Available: ${product.currentStock}, Requested: ${input.quantity}`
      );
    }

    const updateFn = db.transaction(() => {
      db.prepare("UPDATE products SET current_stock = ?, updated_at = datetime('now') WHERE id = ?")
        .run(newStock, productId);

      db.prepare(`
        INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        generateId(), productId, input.quantity,
        input.movementType, input.reason ?? null, userId, timestamp()
      );
    });

    updateFn();
    return this.findById(productId)!;
  }

  getMovements(
    productId: string,
    page: number,
    limit: number
  ): PaginatedResponse<StockMovement> {
    const db = getDatabase();
    const offset = (page - 1) * limit;

    const product = this.findById(productId);
    if (!product) throw AppError.notFound('Product', productId);

    const { total } = db.prepare(
      'SELECT COUNT(*) as total FROM stock_movements WHERE product_id = ?'
    ).get(productId) as any;

    const rows = db.prepare(`
      SELECT sm.*, u.username as created_by_name
      FROM stock_movements sm
      LEFT JOIN users u ON sm.created_by = u.id
      WHERE sm.product_id = ?
      ORDER BY sm.created_at DESC
      LIMIT ? OFFSET ?
    `).all(productId, limit, offset) as any[];

    return {
      data: rows.map(rowToMovement),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
}

export const productRepository = new ProductRepository();
