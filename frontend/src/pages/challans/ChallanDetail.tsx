import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { challansApi } from '../../api/endpoints';
import type { SalesChallan, ChallanStatus } from '../../types';

const statusColors: Record<ChallanStatus, string> = {
  Draft: '#f59e0b', Confirmed: '#10b981', Cancelled: '#ef4444',
};

export default function ChallanDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [challan, setChallan] = useState<SalesChallan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await challansApi.getById(id!);
      setChallan(res.data!);
    } catch { navigate('/challans'); }
  };

  useEffect(() => { load(); }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    setError(''); setLoading(true);
    try { const res = await challansApi.updateStatus(id!, newStatus); setChallan(res.data!); }
    catch (err: any) { setError(err.response?.data?.error || 'Status update failed'); }
    finally { setLoading(false); }
  };

  if (!challan) return <div className="loading">Loading...</div>;

  return (
    <div className="form-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Challan: {challan.challanNumber}</h2>
          <span className="badge" style={{
            background: statusColors[challan.status] + '20',
            color: statusColors[challan.status],
            fontSize: 13, fontWeight: 600,
          }}>{challan.status}</span>
        </div>
        <div className="btn-group">
          {challan.status === 'Draft' && (
            <button onClick={() => handleStatusChange('Confirmed')} disabled={loading} className="btn btn-success">Confirm</button>
          )}
          {challan.status !== 'Cancelled' && (
            <button onClick={() => handleStatusChange('Cancelled')} disabled={loading} className="btn btn-danger">Cancel</button>
          )}
          <button onClick={() => navigate('/challans')} className="btn btn-ghost">Back</button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Customer</div>
            <div className="detail-value">{challan.customerName}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Business</div>
            <div className="detail-value text-muted">{challan.customerBusiness || '-'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Mobile</div>
            <div className="detail-value">{challan.customerMobile || '-'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Address</div>
            <div className="detail-value text-muted">{challan.customerAddress || '-'}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Created</div>
            <div className="detail-value">{new Date(challan.createdAt).toLocaleString()}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Line Items</h3>
        <table className="table">
          <thead>
            <tr>
              <th>#</th><th>Product</th><th>SKU</th><th className="text-right">Price</th><th className="text-right">Qty</th><th className="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {(challan.items || []).map((item, i) => (
              <tr key={item.id}>
                <td className="text-muted">{i + 1}</td>
                <td>{item.productName}</td>
                <td className="mono text-muted">{item.productSku}</td>
                <td className="text-right">{item.unitPrice.toFixed(2)}</td>
                <td className="text-right">{item.quantity}</td>
                <td className="text-right fw-bold">{item.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: '#f8fafc', fontWeight: 600 }}>
              <td colSpan={4} className="text-right">Totals:</td>
              <td className="text-right">{challan.totalQuantity}</td>
              <td className="text-right">{challan.totalAmount.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
