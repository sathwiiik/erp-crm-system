import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi } from '../../api/endpoints';

export default function ProductCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', sku: '', category: '',
    unitPrice: '', currentStock: '0', minStockAlert: '0', location: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await productsApi.create({
        ...form,
        unitPrice: parseFloat(form.unitPrice),
        currentStock: parseInt(form.currentStock) || 0,
        minStockAlert: parseInt(form.minStockAlert) || 0,
      });
      navigate('/products');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create product');
    } finally { setLoading(false); }
  };

  return (
    <div className="form-container">
      <h2 className="page-title">Add Product</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={handleSubmit} className="card form-layout">
        <div className="form-grid">
          <div className="form-group">
            <label>Name *</label>
            <input required value={form.name} onChange={(e) => update('name', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>SKU *</label>
            <input required value={form.sku} onChange={(e) => update('sku', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Category *</label>
            <input required value={form.category} onChange={(e) => update('category', e.target.value)} className="input" placeholder="e.g. Electronics" />
          </div>
          <div className="form-group">
            <label>Unit Price *</label>
            <input required type="number" step="0.01" min="0" value={form.unitPrice} onChange={(e) => update('unitPrice', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Initial Stock</label>
            <input type="number" min="0" value={form.currentStock} onChange={(e) => update('currentStock', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Min Stock Alert</label>
            <input type="number" min="0" value={form.minStockAlert} onChange={(e) => update('minStockAlert', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Location</label>
            <input value={form.location} onChange={(e) => update('location', e.target.value)} className="input" />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => navigate('/products')} className="btn btn-ghost">Cancel</button>
        </div>
      </form>
    </div>
  );
}
