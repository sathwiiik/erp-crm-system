import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { customersApi, productsApi, challansApi } from '../api/endpoints';
import type { Product } from '../types';

interface DashboardStats {
  totalCustomers: number;
  totalProducts: number;
  totalChallans: number;
  lowStockProducts: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0, totalProducts: 0, totalChallans: 0, lowStockProducts: 0,
  });

  useEffect(() => {
    Promise.all([
      customersApi.list({ limit: '1' }),
      productsApi.list({ limit: '1' }),
      challansApi.list({ limit: '1' }),
      productsApi.list({ limit: '1000' }),
    ]).then(([c, p, ch, allP]) => {
      const lowStock = (allP.data || []).filter(
        (prod: Product) => prod.currentStock <= prod.minStockAlert
      ).length;
      setStats({
        totalCustomers: c.meta.total,
        totalProducts: p.meta.total,
        totalChallans: ch.meta.total,
        lowStockProducts: lowStock,
      });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Customers', value: stats.totalCustomers, to: '/customers', color: '#3b82f6' },
    { label: 'Products', value: stats.totalProducts, to: '/products', color: '#10b981' },
    { label: 'Sales Challans', value: stats.totalChallans, to: '/challans', color: '#f59e0b' },
    { label: 'Low Stock Alerts', value: stats.lowStockProducts, to: '/products', color: '#ef4444' },
  ];

  return (
    <div>
      <h2 className="page-title">Dashboard</h2>
      <div className="stats-grid">
        {cards.map((card) => (
          <Link key={card.label} to={card.to} className="stat-card" style={{ borderLeftColor: card.color }}>
            <div className="stat-label">{card.label}</div>
            <div className="stat-value">{card.value}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
