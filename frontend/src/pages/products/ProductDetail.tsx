import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsApi } from '../../api/endpoints';
import type { Product, StockMovement, MovementType } from '../../types';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Product>>({});
  const [stockForm, setStockForm] = useState({ quantity: '', movementType: 'IN' as MovementType, reason: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      const [pRes, mRes] = await Promise.all([
        productsApi.getById(id!),
        productsApi.getMovements(id!, { limit: '20' }),
      ]);
      setProduct(pRes.data!);
      setForm(pRes.data!);
      setMovements(mRes.data);
    } catch { navigate('/products'); }
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async () => {
    setError(''); setLoading(true);
    try { const res = await productsApi.update(id!, form); setProduct(res.data!); setEditing(false); }
    catch (err: any) { setError(err.response?.data?.error || 'Update failed'); }
    finally { setLoading(false); }
  };

  const handleStock = async () => {
    const q = parseInt(stockForm.quantity);
    if (!q || q <= 0) { setError('Enter a valid quantity'); return; }
    setError(''); setLoading(true);
    try {
      const res = await productsApi.updateStock(id!, { quantity: q, movementType: stockForm.movementType, reason: stockForm.reason });
      setProduct(res.data!);
      setStockForm({ quantity: '', movementType: 'IN', reason: '' });
      load();
    } catch (err: any) { setError(err.response?.data?.error || 'Stock update failed'); }
    finally { setLoading(false); }
  };

  if (!product) return <div className="loading">Loading...</div>;

  const lowStock = product.currentStock <= product.minStockAlert;

  return (
    <div className="form-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">{product.name}</h2>
          <span className="mono text-muted">SKU: {product.sku}</span>
        </div>
        <div className="btn-group">
          {editing ? (
            <>
              <button onClick={handleSave} disabled={loading} className="btn btn-success">{loading ? 'Saving...' : 'Save'}</button>
              <button onClick={() => { setEditing(false); setForm(product); }} className="btn btn-ghost">Cancel</button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="btn btn-primary">Edit</button>
          )}
          <button onClick={() => navigate('/products')} className="btn btn-ghost">Back</button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Category</div>
            {editing ? <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input" /> : <div className="detail-value">{product.category}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">Unit Price</div>
            {editing ? <input type="number" step="0.01" min="0" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: parseFloat(e.target.value) })} className="input" /> : <div className="detail-value">{product.unitPrice.toFixed(2)}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">Location</div>
            {editing ? <input value={form.location ?? ''} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input" /> : <div className="detail-value">{product.location || '-'}</div>}
          </div>
        </div>
        <div className="detail-grid" style={{ marginTop: 16 }}>
          <div className="detail-item">
            <div className="detail-label">Current Stock</div>
            <div className="detail-value" style={{ fontSize: 28, fontWeight: 700, color: lowStock ? '#b91c1c' : '#065f46' }}>{product.currentStock}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Min Stock Alert</div>
            {editing ? <input type="number" min="0" value={form.minStockAlert} onChange={(e) => setForm({ ...form, minStockAlert: parseInt(e.target.value) })} className="input" /> : <div className="detail-value">{product.minStockAlert}{lowStock ? ' (Low!)' : ''}</div>}
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3 className="section-title">Stock Movement</h3>
        <div className="stock-move-row">
          <input type="number" min="1" placeholder="Qty" value={stockForm.quantity}
            onChange={(e) => setStockForm({ ...stockForm, quantity: e.target.value })}
            className="input" style={{ width: 100 }} />
          <select value={stockForm.movementType}
            onChange={(e) => setStockForm({ ...stockForm, movementType: e.target.value as MovementType })}
            className="select" style={{ width: 100 }}>
            <option value="IN">IN</option>
            <option value="OUT">OUT</option>
          </select>
          <input placeholder="Reason" value={stockForm.reason}
            onChange={(e) => setStockForm({ ...stockForm, reason: e.target.value })}
            className="input" style={{ width: 200 }} />
          <button onClick={handleStock} disabled={loading} className="btn btn-primary">Update</button>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Movement Log</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th><th>Type</th><th>Qty</th><th>Reason</th><th>By</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id}>
                <td className="text-muted">{new Date(m.createdAt).toLocaleString()}</td>
                <td>
                  <span className="badge" style={{
                    background: m.movementType === 'IN' ? '#d1fae5' : '#fecaca',
                    color: m.movementType === 'IN' ? '#065f46' : '#b91c1c',
                  }}>{m.movementType}</span>
                </td>
                <td className="fw-bold">{m.quantityChanged}</td>
                <td className="text-muted">{m.reason || '-'}</td>
                <td className="text-muted">{m.createdByName || '-'}</td>
              </tr>
            ))}
            {movements.length === 0 && <tr><td colSpan={5} className="empty-cell">No movements yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
