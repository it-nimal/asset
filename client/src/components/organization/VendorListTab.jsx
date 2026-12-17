import React, { useState, useMemo } from 'react';
import {
  Truck,
  Plus,
  Mail,
  Phone,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';

export default function VendorListTab({ vendors = [], assets = [], onSuccess }) {
  const toast = useToast();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');

  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    assets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [assets]);

  const filteredVendors = useMemo(() => {
    if (deviceTypeFilter === 'All') return vendors;
    return vendors.filter((v) => {
      const vName = (v.name || '').trim().toLowerCase();
      return assets.some(
        (a) =>
          (a.deviceType || '').trim() === deviceTypeFilter &&
          ((a.vendorName || a.vendor || '').trim().toLowerCase() === vName)
      );
    });
  }, [vendors, assets, deviceTypeFilter]);
  const [form, setForm] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    category: 'Hardware & IT Equipment',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Vendor name is required');
      return;
    }
    setLoading(true);
    try {
      await api.createVendor(form);
      toast.success('Vendor added successfully');
      setShowModal(false);
      setForm({ name: '', contactPerson: '', email: '', phone: '', address: '', category: 'Hardware & IT Equipment' });
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message || 'Failed to add vendor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Vendors & OEM Partners ({vendors.length})
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: 0 }}>
            Manage hardware manufacturers, warranty providers, and maintenance partners.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <select
            value={deviceTypeFilter}
            onChange={(e) => setDeviceTypeFilter(e.target.value)}
            className="form-select"
            style={{ height: '36px', fontSize: '0.8rem', width: 'auto' }}
            aria-label="Filter vendors by Device Type"
          >
            <option value="All">All Device Types</option>
            {deviceTypeOptions.map((dt) => (
              <option key={dt} value={dt}>
                {dt}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <Plus size={16} />
            <span>Add Vendor</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {filteredVendors.map((v) => {
          const vName = (v.name || '').trim().toLowerCase();
          const suppliedCount = assets.filter(
            (a) =>
              (a.vendorName || a.vendor || '').trim().toLowerCase() === vName &&
              (deviceTypeFilter === 'All' || (a.deviceType || '').trim() === deviceTypeFilter)
          ).length;
          return (
          <div key={v._id || v.name} className="card card-hoverable" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(251, 191, 36, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fbbf24',
                }}
              >
                <Truck size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  {v.name}
                </h3>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{v.category}</span>
              </div>
              <span className="badge badge-info">{suppliedCount} Assets</span>
            </div>

            {v.contactPerson && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>Contact: {v.contactPerson}</div>}
            {v.email && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Mail size={13} /> {v.email}</div>}
            {v.phone && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.2rem' }}><Phone size={13} /> {v.phone}</div>}
          </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Truck size={18} color="var(--primary)" />
                <h3>Add Vendor / OEM Partner</h3>
              </div>
              <button type="button" className="btn btn-ghost btn-icon btn-xs" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="form-group">
                  <label className="form-label">Vendor / Partner Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Dell Authorized Distributors"
                    required
                  />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      placeholder="Hardware & IT Equipment"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Contact Person</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.contactPerson}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      placeholder="e.g. Amit Verma"
                    />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="support@vendor.com"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 9876543210"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Office or service center address"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                  {loading ? 'Saving...' : 'Create Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
