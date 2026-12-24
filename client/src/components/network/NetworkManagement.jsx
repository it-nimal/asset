import React, { useState, useMemo } from 'react';
import {
  Radio,
  Server,
  Plus,
  Search,
  X,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';
import { compareSortValues, getMakeModelLabel } from '../../utils/tableSort';

export default function NetworkManagement({ devices = [], onRefresh }) {
  const toast = useToast();
  const [showAddModal, setShowAddModal] = useState(false);
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('hostname');
  const [sortOrder, setSortOrder] = useState('asc');

  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    devices.forEach((d) => {
      const dt = (d.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [devices]);

  const filteredDevices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return devices.filter((d) => {
      if (deviceTypeFilter !== 'All' && (d.deviceType || '').trim() !== deviceTypeFilter) {
        return false;
      }
      if (q) {
        const text = [d.hostname, d.deviceType, d.ipAddress, d.managementIp, d.macAddress, d.vendor, d.model, d.location, d.rack]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [devices, deviceTypeFilter, searchTerm]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return <ArrowUpDown size={12} color="var(--text-faint)" />;
    return sortOrder === 'asc' ? <ArrowUp size={12} color="#38bdf8" /> : <ArrowDown size={12} color="#38bdf8" />;
  };

  const sortedDevices = useMemo(() => {
    const getSortValue = (d) => {
      if (sortBy === 'model') return getMakeModelLabel(d, 'vendor', 'model');
      return d[sortBy] ?? '';
    };
    return [...filteredDevices].sort((a, b) => compareSortValues(getSortValue(a), getSortValue(b), sortOrder));
  }, [filteredDevices, sortBy, sortOrder]);
  const [newDev, setNewDev] = useState({
    hostname: '',
    deviceType: 'Switch',
    ipAddress: '',
    managementIp: '',
    macAddress: '',
    serialNumber: '',
    vendor: 'Cisco',
    model: 'Catalyst 9300',
    firmwareVersion: 'v17.9',
    location: 'Vitromed HQ - Delhi NCR',
    rack: 'Rack-A01',
    uPosition: 'U40',
    status: 'Online',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createNetworkDevice(newDev);
      toast.success(`Network node "${newDev.hostname}" registered!`, 'Network Device Added');
      setShowAddModal(false);
      setNewDev({
        hostname: '',
        deviceType: 'Switch',
        ipAddress: '',
        managementIp: '',
        macAddress: '',
        serialNumber: '',
        vendor: 'Cisco',
        model: 'Catalyst 9300',
        firmwareVersion: 'v17.9',
        location: 'Vitromed HQ - Delhi NCR',
        rack: 'Rack-A01',
        uPosition: 'U40',
        status: 'Online',
      });
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error(err.message, 'Registration Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '1.5rem 2rem 4rem', maxWidth: '1440px', margin: '0 auto' }}>
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.75rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Infrastructure Hardware & Network Racks
          </h1>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Enterprise switches, border firewalls, Wi-Fi access points, rack unit positions, and IP bindings.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="btn btn-primary btn-sm"
        >
          <Plus size={14} />
          <span>Add Network Node</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div
        className="card"
        style={{
          padding: '0.85rem 1.15rem',
          marginBottom: '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap', flex: 1 }}>
          <div style={{ position: 'relative', width: '280px', maxWidth: '100%' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-faint)' }} />
            <input
              type="text"
              placeholder="Search hostname, IP, vendor, rack..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
              style={{ paddingLeft: '2rem', paddingRight: searchTerm ? '1.8rem' : '0.65rem', height: '34px', fontSize: '0.8rem' }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-faint)', cursor: 'pointer', display: 'flex' }}
                title="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Device Type:</span>
            <select
              value={deviceTypeFilter}
              onChange={(e) => setDeviceTypeFilter(e.target.value)}
              className="form-select"
              style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
              aria-label="Filter by Device Type"
            >
              <option value="All">All Device Types</option>
              {deviceTypeOptions.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          Showing <strong>{filteredDevices.length}</strong> of {devices.length} nodes
        </span>
      </div>

      {/* Network Devices Table */}
      <div className="table-container">
        <div style={{ overflowX: 'auto' }}>
          <table className="table-modern">
            <thead>
              <tr>
                <th style={{ width: '60px', textAlign: 'center', whiteSpace: 'nowrap' }}>Sr. No.</th>
                <th onClick={() => handleSort('hostname')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Hostname</span>
                    {getSortIcon('hostname')}
                  </div>
                </th>
                <th onClick={() => handleSort('deviceType')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Device Type</span>
                    {getSortIcon('deviceType')}
                  </div>
                </th>
                <th onClick={() => handleSort('ipAddress')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>IP Address</span>
                    {getSortIcon('ipAddress')}
                  </div>
                </th>
                <th onClick={() => handleSort('managementIp')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Management IP</span>
                    {getSortIcon('managementIp')}
                  </div>
                </th>
                <th onClick={() => handleSort('macAddress')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>MAC Address</span>
                    {getSortIcon('macAddress')}
                  </div>
                </th>
                <th onClick={() => handleSort('model')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Vendor & Model</span>
                    {getSortIcon('model')}
                  </div>
                </th>
                <th onClick={() => handleSort('location')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Facility & Plant</span>
                    {getSortIcon('location')}
                  </div>
                </th>
                <th onClick={() => handleSort('rack')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Rack / Slot</span>
                    {getSortIcon('rack')}
                  </div>
                </th>
                <th onClick={() => handleSort('status')} style={{ cursor: 'pointer', userSelect: 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span>Status</span>
                    {getSortIcon('status')}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredDevices.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                      <Radio size={32} color="var(--text-faint)" />
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {devices.length === 0 ? 'No Network Nodes Registered' : 'No Matching Network Nodes'}
                      </div>
                      <div style={{ color: 'var(--text-faint)', fontSize: '0.78rem' }}>
                        {devices.length === 0
                          ? 'Register core switches, firewalls, and server rack gear using "+ Add Network Node".'
                          : 'Try adjusting your device type filter or search query.'}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedDevices.map((dev, idx) => (
                  <tr key={dev._id || idx}>
                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <span className="font-mono" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        {dev.hostname}
                      </span>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: 'var(--bg-surface-elevated)',
                          color: 'var(--text-secondary)',
                          border: '1px solid var(--border-default)',
                        }}
                      >
                        {dev.deviceType}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono" style={{ color: 'var(--status-available-text)', fontWeight: 600, fontSize: '0.78rem' }}>
                        {dev.ipAddress}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono" style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                        {dev.managementIp || '—'}
                      </span>
                    </td>
                    <td>
                      <span className="font-mono" style={{ color: 'var(--text-faint)', fontSize: '0.72rem' }}>
                        {dev.macAddress || '—'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {dev.vendor} {dev.model}
                        </span>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text-faint)' }}>
                          FW: {dev.firmwareVersion || 'Latest'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span style={{ color: 'var(--text-secondary)' }}>{dev.location}</span>
                    </td>
                    <td>
                      <span
                        className="font-mono"
                        style={{
                          fontSize: '0.72rem',
                          padding: '0.15rem 0.45rem',
                          borderRadius: 'var(--radius-xs)',
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                          fontWeight: 700,
                        }}
                      >
                        {dev.rack} / {dev.uPosition}
                      </span>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: dev.status === 'Online' ? 'var(--status-available-bg)' : 'var(--status-lost-bg)',
                          color: dev.status === 'Online' ? 'var(--status-available-text)' : 'var(--status-lost-text)',
                          border: `1px solid ${dev.status === 'Online' ? 'var(--status-available-border)' : 'var(--status-lost-border)'}`,
                        }}
                      >
                        {dev.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Network Node Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Radio size={18} color="var(--primary)" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Register Network Infrastructure Node</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="btn btn-ghost btn-icon btn-xs"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Hostname <span style={{ color: '#f87171' }}>*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. SW-CORE-01"
                      value={newDev.hostname}
                      onChange={(e) => setNewDev({ ...newDev, hostname: e.target.value })}
                      className="form-control"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Node Type</label>
                    <select
                      value={newDev.deviceType}
                      onChange={(e) => setNewDev({ ...newDev, deviceType: e.target.value })}
                      className="form-select"
                    >
                      <option value="Switch">Switch (L2/L3)</option>
                      <option value="Router">Border Gateway / Router</option>
                      <option value="Firewall">UTM Firewall</option>
                      <option value="Access Point">Wi-Fi Access Point</option>
                      <option value="Server Rack">HCI Rack Enclosure</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Production IP Address <span style={{ color: '#f87171' }}>*</span></label>
                    <input
                      type="text"
                      required
                      placeholder="192.168.1.1"
                      value={newDev.ipAddress}
                      onChange={(e) => setNewDev({ ...newDev, ipAddress: e.target.value })}
                      className="form-control"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Management / OOB IP</label>
                    <input
                      type="text"
                      placeholder="10.0.0.1"
                      value={newDev.managementIp}
                      onChange={(e) => setNewDev({ ...newDev, managementIp: e.target.value })}
                      className="form-control"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Vendor</label>
                    <input
                      type="text"
                      value={newDev.vendor}
                      onChange={(e) => setNewDev({ ...newDev, vendor: e.target.value })}
                      className="form-control"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Model</label>
                    <input
                      type="text"
                      value={newDev.model}
                      onChange={(e) => setNewDev({ ...newDev, model: e.target.value })}
                      className="form-control"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Rack Identifier</label>
                    <input
                      type="text"
                      placeholder="Rack-A01"
                      value={newDev.rack}
                      onChange={(e) => setNewDev({ ...newDev, rack: e.target.value })}
                      className="form-control"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">U-Position Slot</label>
                    <input
                      type="text"
                      placeholder="U40"
                      value={newDev.uPosition}
                      onChange={(e) => setNewDev({ ...newDev, uPosition: e.target.value })}
                      className="form-control"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-outline btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-sm"
                >
                  {submitting ? 'Registering...' : 'Confirm Node'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}