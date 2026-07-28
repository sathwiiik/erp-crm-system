import bcrypt from 'bcryptjs';
import { getDatabase } from './connection';
import { generateId, timestamp } from '../shared/utils';

export async function seedDatabase(): Promise<void> {
  const db = getDatabase();
  const existing = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };

  if (existing.count > 0) {
    console.log('[DB] Already seeded, skipping');
    return;
  }

  const hash = await bcrypt.hash('password123', 12);

  const users = [
    { username: 'admin', role: 'admin' },
    { username: 'sales', role: 'sales' },
    { username: 'warehouse', role: 'warehouse' },
    { username: 'accounts', role: 'accounts' },
  ];

  const stmt = db.prepare(
    'INSERT INTO users (id, username, password_hash, role) VALUES (?, ?, ?, ?)'
  );

  const seedFn = db.transaction(() => {
    for (const u of users) {
      stmt.run(generateId(), u.username, hash, u.role);
    }

    const adminId = (db.prepare("SELECT id FROM users WHERE username = 'admin'").get() as any).id;

    const customerId = generateId();
    db.prepare(`
      INSERT INTO customers (id, name, mobile, email, business_name, customer_type, address, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'Active', ?)
    `).run(customerId, 'Sample Customer', '9876543210', 'sample@example.com', 'Sample Corp', 'Retail', '123 Sample St', adminId);

    const productId = generateId();
    const productId2 = generateId();
    db.prepare(`
      INSERT INTO products (id, name, sku, category, unit_price, current_stock, min_stock_alert, location, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(productId, 'Sample Product A', 'SKU-A001', 'Electronics', 250.00, 100, 10, 'Warehouse 1', adminId);

    db.prepare(`
      INSERT INTO products (id, name, sku, category, unit_price, current_stock, min_stock_alert, location, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(productId2, 'Sample Product B', 'SKU-B002', 'Stationery', 45.00, 200, 20, 'Warehouse 2', adminId);

    db.prepare(`
      INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by)
      VALUES (?, ?, 100, 'IN', 'Initial stock', ?)
    `).run(generateId(), productId, adminId);

    db.prepare(`
      INSERT INTO stock_movements (id, product_id, quantity_changed, movement_type, reason, created_by)
      VALUES (?, ?, 200, 'IN', 'Initial stock', ?)
    `).run(generateId(), productId2, adminId);
  });

  seedFn();

  console.log('[DB] Seed completed');
  console.log('[DB] Test accounts (password: password123): admin | sales | warehouse | accounts');
}
