import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { customersApi } from '../../api/endpoints';
import type { Customer, CustomerStatus } from '../../types';

const statusColors: Record<CustomerStatus, string> = {
  Lead: '#f59e0b', Active: '#10b981', Inactive: '#94a3b8',
};

export default function CustomerList() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const limit = 15;

  const load = async (p: number) => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(p), limit: String(limit) };
      if (search) params.search = search;
      if (status) params.status = status;
      const res = await customersApi.list(params);
      setCustomers(res.data);
      setTotal(res.meta.total);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(page); }, [page, status]);

  const handleSearch = () => { setPage(1); load(1); };

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Customers</h2>
        <button className="btn btn-primary" onClick={() => navigate('/customers/new')}>+ Add Customer</button>
      </div>

      <div className="filters">
        <input
          placeholder="Search by name, mobile, email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          className="input"
          style={{ flex: 1 }}
        />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="select">
          <option value="">All Status</option>
          <option value="Lead">Lead</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <button onClick={handleSearch} className="btn btn-secondary">Search</button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Mobile</th>
              <th>Business</th>
              <th>Type</th>
              <th>Status</th>
              <th>Follow-up</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="empty-cell">Loading...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={7} className="empty-cell">No customers found</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link to={`/customers/${c.id}`} className="link">{c.name}</Link>
                  </td>
                  <td>{c.mobile}</td>
                  <td className="text-muted">{c.businessName || '-'}</td>
                  <td>{c.customerType}</td>
                  <td>
                    <span className="badge" style={{
                      background: statusColors[c.status] + '20',
                      color: statusColors[c.status],
                    }}>{c.status}</span>
                  </td>
                  <td className="text-muted">{c.followUpDate || '-'}</td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => navigate(`/customers/${c.id}`)}>View</button>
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
