import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { challansApi } from '../../api/endpoints';
import type { SalesChallan, ChallanStatus } from '../../types';

const statusColors: Record<ChallanStatus, string> = {
  Draft: '#f59e0b', Confirmed: '#10b981', Cancelled: '#ef4444',
};

export default function ChallanList() {
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const navigate = useNavigate();
  const limit = 15;

  const load = async (p: number) => {
    try {
      const params: Record<string, string> = { page: String(p), limit: String(limit) };
      if (status) params.status = status;
      const res = await challansApi.list(params);
      setChallans(res.data);
      setTotal(res.meta.total);
    } catch {}
  };

  useEffect(() => { load(page); }, [page, status]);

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Sales Challans</h2>
        <button className="btn btn-primary" onClick={() => navigate('/challans/new')}>+ New Challan</button>
      </div>

      <div className="filters">
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="select">
          <option value="">All Status</option>
          <option value="Draft">Draft</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Challan No.</th><th>Customer</th><th>Qty</th><th>Amount</th><th>Status</th><th>Date</th><th></th>
            </tr>
          </thead>
          <tbody>
            {challans.length === 0 ? (
              <tr><td colSpan={7} className="empty-cell">No challans found</td></tr>
            ) : (
              challans.map((ch) => (
                <tr key={ch.id}>
                  <td className="mono fw-bold">
                    <Link to={`/challans/${ch.id}`} className="link">{ch.challanNumber}</Link>
                  </td>
                  <td>{ch.customerName}</td>
                  <td>{ch.totalQuantity}</td>
                  <td className="fw-bold">{ch.totalAmount.toFixed(2)}</td>
                  <td>
                    <span className="badge" style={{
                      background: statusColors[ch.status] + '20',
                      color: statusColors[ch.status],
                    }}>{ch.status}</span>
                  </td>
                  <td className="text-muted">{new Date(ch.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/challans/${ch.id}`)}>View</button>
                  </td>
                </tr>
              ))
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
