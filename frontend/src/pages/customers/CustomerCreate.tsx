import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { customersApi } from '../../api/endpoints';
import type { CustomerType } from '../../types';

export default function CustomerCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', mobile: '', email: '', businessName: '', gstNumber: '',
    customerType: 'Retail' as CustomerType, address: '', followUpDate: '', notes: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await customersApi.create(form);
      navigate('/customers');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create customer');
    } finally { setLoading(false); }
  };

  const update = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="form-container">
      <h2 className="page-title">Add Customer</h2>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="card form-layout">
        <div className="form-grid">
          <div className="form-group">
            <label>Name *</label>
            <input required value={form.name} onChange={(e) => update('name', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Mobile *</label>
            <input required value={form.mobile} onChange={(e) => update('mobile', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Business Name</label>
            <input value={form.businessName} onChange={(e) => update('businessName', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>GST Number</label>
            <input value={form.gstNumber} onChange={(e) => update('gstNumber', e.target.value)} className="input" />
          </div>
          <div className="form-group">
            <label>Customer Type *</label>
            <select value={form.customerType} onChange={(e) => update('customerType', e.target.value)} className="select">
              <option value="Retail">Retail</option>
              <option value="Wholesale">Wholesale</option>
              <option value="Distributor">Distributor</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Address</label>
          <input value={form.address} onChange={(e) => update('address', e.target.value)} className="input" />
        </div>
        <div className="form-group">
          <label>Follow-up Date</label>
          <input type="date" value={form.followUpDate} onChange={(e) => update('followUpDate', e.target.value)} className="input" style={{ maxWidth: '250px' }} />
        </div>
        <div className="form-group">
          <label>Notes</label>
          <textarea value={form.notes} onChange={(e) => update('notes', e.target.value)} className="input" rows={3} />
        </div>
        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn btn-primary">{loading ? 'Saving...' : 'Save'}</button>
          <button type="button" onClick={() => navigate('/customers')} className="btn btn-ghost">Cancel</button>
        </div>
      </form>
    </div>
  );
}
