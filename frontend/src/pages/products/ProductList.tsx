import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productsApi } from '../../api/endpoints';
import type { Product } from '../../types';

export default function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const limit = 15;

  useEffect(() => {
    productsApi.getCategories().then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  const load = async (p: number) => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(p), limit: String(limit) };
      if (search) params.search = search;
      if (category) params.category = category;
      const res = await productsApi.list(params);
      setProducts(res.data);
      setTotal(res.meta.total);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page, category]);

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Products</h2>
        <button className="btn btn-primary" onClick={() => navigate('/products/new')}>+ Add Product</button>
      </div>

      <div className="filters">
        <input placeholder="Search by name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (setPage(1), load(1))} className="input" style={{ flex: 1 }} />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="select">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button onClick={() => { setPage(1); load(1); }} className="btn btn-secondary">Search</button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Unit Price</th>
              <th>Stock</th>
              <th>Min Alert</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="empty-cell">Loading...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={7} className="empty-cell">No products found</td></tr>
            ) : (
              products.map((p) => {
                const lowStock = p.currentStock <= p.minStockAlert;
                return (
                  <tr key={p.id} style={{ background: lowStock ? '#fef2f2' : undefined }}>
                    <td className="mono">{p.sku}</td>
                    <td><Link to={`/products/${p.id}`} className="link">{p.name}</Link></td>
                    <td>{p.category}</td>
                    <td>{p.unitPrice.toFixed(2)}</td>
                    <td>
                      <span className="badge" style={{
                        background: lowStock ? '#fecaca' : '#d1fae5',
                        color: lowStock ? '#b91c1c' : '#065f46',
                      }}>{p.currentStock}</span>
                    </td>
                    <td>{p.minStockAlert}</td>
                    <td>
                      <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/products/${p.id}`)}>View</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {total > limit && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="btn btn-ghost">Previous</button>
          <span className="pagination-info">Page {page} of {Math.ceil(total / limit)}</span>
          <button disabled={page >= Math.ceil(total / limit)} onClick={() => setPage((p) => p + 1)} className="btn btn-ghost">Next</button>
        </div>
      )}
    </div>
  );
}
