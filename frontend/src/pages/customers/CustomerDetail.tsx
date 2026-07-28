import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { customersApi } from '../../api/endpoints';
import type { Customer, CustomerStatus, CustomerType } from '../../types';

const statusColors: Record<CustomerStatus, string> = {
  Lead: '#f59e0b', Active: '#10b981', Inactive: '#94a3b8',
};

export default function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Customer>>({});
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const res = await customersApi.getById(id!);
      setCustomer(res.data!);
      setForm(res.data!);
    } catch { navigate('/customers'); }
  };

  useEffect(() => { load(); }, [id]);

  const handleSave = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await customersApi.update(id!, form);
      setCustomer(res.data!);
      setEditing(false);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Update failed');
    } finally { setLoading(false); }
  };

  const handleAddNote = async () => {
    if (!note.trim()) return;
    setLoading(true);
    try {
      const res = await customersApi.addNote(id!, note);
      setCustomer(res.data!);
      setNote('');
    } catch {} finally { setLoading(false); }
  };

  if (!customer) return <div className="loading">Loading...</div>;

  const input = (key: string, type = 'text') => (
    <input
      type={type} value={(form as any)[key] ?? ''}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      className="input"
    />
  );

  return (
    <div className="form-container">
      <div className="page-header">
        <h2 className="page-title">{customer.name}</h2>
        <div className="btn-group">
          {editing ? (
            <>
              <button onClick={handleSave} disabled={loading} className="btn btn-success">{loading ? 'Saving...' : 'Save'}</button>
              <button onClick={() => { setEditing(false); setForm(customer); }} className="btn btn-ghost">Cancel</button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="btn btn-primary">Edit</button>
          )}
          <button onClick={() => navigate('/customers')} className="btn btn-ghost">Back</button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Mobile</div>
            {editing ? input('mobile') : <div className="detail-value">{customer.mobile}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">Email</div>
            {editing ? input('email') : <div className="detail-value">{customer.email || '-'}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">Business Name</div>
            {editing ? input('businessName') : <div className="detail-value">{customer.businessName || '-'}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">GST Number</div>
            {editing ? input('gstNumber') : <div className="detail-value">{customer.gstNumber || '-'}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">Type</div>
            {editing ? (
              <select value={form.customerType} onChange={(e) => setForm({ ...form, customerType: e.target.value as CustomerType })} className="select">
                <option value="Retail">Retail</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Distributor">Distributor</option>
              </select>
            ) : <div className="detail-value">{customer.customerType}</div>}
          </div>
          <div className="detail-item">
            <div className="detail-label">Status</div>
            {editing ? (
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CustomerStatus })} className="select">
                <option value="Lead">Lead</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            ) : (
              <span className="badge" style={{ background: statusColors[customer.status] + '20', color: statusColors[customer.status] }}>{customer.status}</span>
            )}
          </div>
          <div className="detail-item">
            <div className="detail-label">Follow-up Date</div>
            {editing ? input('followUpDate', 'date') : <div className="detail-value">{customer.followUpDate || '-'}</div>}
          </div>
        </div>
        <div className="detail-item" style={{ marginTop: 12 }}>
          <div className="detail-label">Address</div>
          {editing ? input('address') : <div className="detail-value">{customer.address || '-'}</div>}
        </div>
      </div>

      <div className="card">
        <h3 className="section-title">Follow-up Notes</h3>
        <div className="note-input-row">
          <input
            placeholder="Type a follow-up note and press Enter..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddNote()}
            className="input"
            style={{ flex: 1 }}
          />
          <button onClick={handleAddNote} disabled={loading || !note.trim()} className="btn btn-primary">Add</button>
        </div>
        <div className="notes-list">
          {customer.notes ? (
            customer.notes.split('\n').filter(Boolean).map((line, i) => (
              <div key={i} className="note-item">{line}</div>
            ))
          ) : (
            <div className="empty-state">No notes yet</div>
          )}
        </div>
      </div>
    </div>
  );
}
