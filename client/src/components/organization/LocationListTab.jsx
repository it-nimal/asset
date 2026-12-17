import React, { useState, useMemo } from 'react';
import { Plus, Building2, Edit3, X } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';

export default function LocationListTab({ locations = [], assets = [], onSuccess }) {
  const toast = useToast();
  const [showModal, setShowModal] = useState(false);
  const [locToEdit, setLocToEdit] = useState(null);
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
  const [form, setForm] = useState({
    name: '',
    building: 'Tower A',
    floor: '1st Floor',
    room: 'Room 101',
    address: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Location name is required');
      return;
    }
    setLoading(true);
    try {
      if (locToEdit) {
        await api.updateLocation(locToEdit._id, form);
        toast.success('Location updated successfully');
      } else {
        await api.createLocation(form);
        toast.success('Location created successfully');
      }
      setShowModal(false);
      setLocToEdit(null);
      setForm({ name: '', building: 'Tower A', floor: '1st Floor', room: 'Room 101', address: '' });
      if (onSuccess) onSuccess();
    } catch (err) {
      toast.error(err.message || 'Failed to save location');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Locations & Facilities Directory
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: 0 }}>
            Manage company plant locations, facilities, and stationed equipment.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <select
            value={deviceTypeFilter}
            onChange={(e) => setDeviceTypeFilter(e.target.value)}
            className="form-select"
            style={{ height: '36px', fontSize: '0.8rem', width: 'auto' }}
            aria-label="Filter location devices by Device Type"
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
            onClick={() => {
              setLocToEdit(null);
              setForm({ name: '', building: 'Tower A', floor: '1st Floor', room: 'Room 101', address: '' });
              setShowModal(true);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}
          >
            <Plus size={16} />
            <span>Add Location</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
        {locations.map((loc) => {
          const locAssets = assets.filter(
            (a) =>
              (a.plant === loc.name || a.location === loc.name) &&
              (deviceTypeFilter === 'All' || (a.deviceType || '').trim() === deviceTypeFilter)
          );

          return (
            <div key={loc._id || loc.name} className="card card-hoverable" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(56, 189, 248, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#38bdf8',
                    }}
                  >
                    <Building2 size={20} />
                  </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                        {loc.name}
                      </h3>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {loc.building} • {loc.floor} • {loc.room}
                      </span>
                    </div>
                  </div>
                  {loc._id && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-xs"
                      title="Edit Location"
                      onClick={() => {
                        setLocToEdit(loc);
                        setForm({
                          name: loc.name || '',
                          building: loc.building || 'Tower A',
                          floor: loc.floor || '1st Floor',
                          room: loc.room || 'Room 101',
                          address: loc.address || '',
                        });
                        setShowModal(true);
                      }}
                    >
                      <Edit3 size={14} />
                    </button>
                  )}
                </div>

              <div style={{ marginTop: '0.85rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {loc.address || 'Corporate Facility Site'}
              </div>

              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  {deviceTypeFilter === 'All' ? 'Stationed Devices:' : `${deviceTypeFilter} Devices:`}
                </span>
                <span className="badge badge-available">{locAssets.length} Assets</span>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Building2 size={18} color="var(--primary)" />
                <h3>{locToEdit ? 'Edit Plant / Location' : 'Add Plant / Location'}</h3>
              </div>
              <button type="button" className="btn btn-ghost btn-icon btn-xs" onClick={() => setShowModal(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="form-group">
                  <label className="form-label">Location / Plant Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Vitromed Plant 2"
                    required
                  />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Building</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.building}
                      onChange={(e) => setForm({ ...form, building: e.target.value })}
                      placeholder="e.g. Tower A"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Floor</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.floor}
                      onChange={(e) => setForm({ ...form, floor: e.target.value })}
                      placeholder="e.g. 1st Floor"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Room / Bay</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    placeholder="e.g. Room 101"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Facility Address</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="e.g. 22 Godam Industrial Area, Jaipur"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={loading}>
                  {loading ? 'Saving...' : locToEdit ? 'Update Location' : 'Create Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
