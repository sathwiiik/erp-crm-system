import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { challansApi, customersApi, productsApi } from '../../api/endpoints';
import type { Customer, Product } from '../../types';

interface LineItem {
  productId: string;
  productName: string;
  productSku: string;
  unitPrice: number;
  quantity: number;
  stock: number;
}

export default function ChallanCreate() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [lines, setLines] = useState<LineItem[]>([]);
  const [status, setStatus] = useState<'Draft' | 'Confirmed'>('Draft');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    customersApi.list({ limit: '200' }).then((r) => setCustomers(r.data)).catch(() => {});
    productsApi.list({ limit: '200' }).then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const selectCustomer = (c: Customer) => {
    setCustomerId(c.id);
    setCustomerSearch(c.name);
    setShowDropdown(false);
  };

  const addLine = (product: Product) => {
    if (lines.find((l) => l.productId === product.id)) return;
    setLines([...lines, {
      productId: product.id, productName: product.name,
      productSku: product.sku, unitPrice: product.unitPrice,
      quantity: 1, stock: product.currentStock,
    }]);
  };

  const removeLine = (id: string) => setLines(lines.filter((l) => l.productId !== id));
  const updateQty = (id: string, qty: number) =>
    setLines(lines.map((l) => l.productId === id ? { ...l, quantity: Math.max(1, qty) } : l));

  const totalQty = lines.reduce((s, l) => s + l.quantity, 0);
  const totalAmt = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);

  const handleSubmit = async () => {
    if (!customerId) { setError('Select a customer'); return; }
    if (lines.length === 0) { setError('Add at least one product'); return; }
    setError('');
    setLoading(true);
    try {
      await challansApi.create({
        customerId,
        items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity })),
        status,
      });
      navigate('/challans');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create challan');
    } finally { setLoading(false); }
  };

  return (
    <div className="form-container">
      <h2 className="page-title">New Sales Challan</h2>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="challan-form-grid">
        <div className="card">
          <div className="detail-label">Customer *</div>
          <input
            placeholder="Search customer..."
            value={customerSearch}
            onChange={(e) => { setCustomerSearch(e.target.value); setShowDropdown(true); }}
            onFocus={() => setShowDropdown(true)}
            className="input"
          />
          {showDropdown && customerSearch && !customerId && (
            <div className="dropdown">
              {filteredCustomers.map((c) => (
                <div key={c.id} className="dropdown-item" onClick={() => selectCustomer(c)}>{c.name} - {c.mobile}</div>
              ))}
              {filteredCustomers.length === 0 && <div className="dropdown-item text-muted">No matches</div>}
            </div>
          )}
          {customerId && (
            <div className="selected-customer">
              Selected: {customerSearch}
              <button onClick={() => { setCustomerId(''); setCustomerSearch(''); }} className="btn-reset">X</button>
            </div>
          )}
        </div>

        <div className="card">
          <div className="detail-label">Status</div>
          <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="select" style={{ width: '100%' }}>
            <option value="Draft">Draft</option>
            <option value="Confirmed">Confirmed</option>
          </select>
          {status === 'Confirmed' && <div className="text-warning">Confirming will immediately reduce stock.</div>}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3 className="section-title">Add Products</h3>
        <div className="product-chips">
          {products.map((p) => {
            const added = !!lines.find((l) => l.productId === p.id);
            return (
              <button key={p.id} onClick={() => addLine(p)} disabled={added}
                className={`chip ${added ? 'chip-disabled' : ''}`}>
                {p.name} ({p.sku}) - {p.currentStock} in stock
              </button>
            );
          })}
        </div>

        {lines.length > 0 && (
          <table className="table" style={{ marginTop: 12 }}>
            <thead>
              <tr>
                <th>Product</th><th>SKU</th><th>Price</th><th>Qty</th><th>Total</th><th></th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.productId}>
                  <td>{l.productName}</td>
                  <td className="mono text-muted">{l.productSku}</td>
                  <td>{l.unitPrice.toFixed(2)}</td>
                  <td>
                    <input type="number" min="1" value={l.quantity}
                      onChange={(e) => updateQty(l.productId, parseInt(e.target.value) || 1)}
                      className="input" style={{ width: 70 }} />
                    <span className="text-muted" style={{ marginLeft: 4, fontSize: 11 }}>(Stock: {l.stock})</span>
                  </td>
                  <td className="fw-bold">{(l.unitPrice * l.quantity).toFixed(2)}</td>
                  <td><button onClick={() => removeLine(l.productId)} className="btn btn-sm btn-danger-text">Remove</button></td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ background: '#f8fafc', fontWeight: 600 }}>
                <td colSpan={3} style={{ textAlign: 'right' }}>Totals:</td>
                <td>{totalQty}</td>
                <td>{totalAmt.toFixed(2)}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      <div className="form-actions" style={{ marginTop: 16 }}>
        <button onClick={handleSubmit} disabled={loading} className={`btn ${status === 'Confirmed' ? 'btn-success' : 'btn-primary'}`}>
          {loading ? 'Creating...' : status === 'Confirmed' ? 'Confirm & Create' : 'Save as Draft'}
        </button>
        <button onClick={() => navigate('/challans')} className="btn btn-ghost">Cancel</button>
      </div>
    </div>
  );
}
