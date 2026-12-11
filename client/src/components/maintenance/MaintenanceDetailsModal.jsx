import React, { useState } from 'react';
import {
  Wrench,
  X,
  User,
  Laptop,
  Clock,
  ShieldCheck,
  Truck,
  Activity,
  AlertCircle,
  ArrowLeftRight,
  FileText,
  Paperclip,
  ExternalLink,
  Upload,
  Edit2,
  Trash2,
} from 'lucide-react';
import MaintenanceStatusBadge from './MaintenanceStatusBadge';
import MaintenanceQCModal from './MaintenanceQCModal';
import MaintenanceReturnModal from './MaintenanceReturnModal';
import { api } from '../../services/api';
import { openAttachmentDocument } from '../../utils/format';

export default function MaintenanceDetailsModal({ isOpen, onClose, ticket, onUpdated }) {
  const [showQCModal, setShowQCModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisData, setDiagnosisData] = useState({
    diagnosis: ticket?.diagnosis || '',
    rootCause: ticket?.rootCause || '',
    recommendedAction: ticket?.recommendedAction || '',
  });

  const [isEditingService, setIsEditingService] = useState(false);
  const [serviceData, setServiceData] = useState({
    repairType: ticket?.repairType || 'Internal IT Repair',
    isOutsideRepair: Boolean(ticket?.isOutsideRepair || ticket?.repairType === 'Vendor Repair'),
    vendor: ticket?.vendor || ticket?.serviceVendor || '',
    poNumber: ticket?.poNumber || '',
    repairCost: ticket?.repairCost || ticket?.cost || 0,
    serviceNotes: ticket?.serviceNotes || '',
  });
  const [poAttachment, setPoAttachment] = useState(ticket?.poAttachment || null);
  const [serviceError, setServiceError] = useState(null);
  const [serviceSaving, setServiceSaving] = useState(false);

  if (!isOpen || !ticket) return null;

  const handleSaveDiagnosis = async () => {
    try {
      const res = await api.diagnoseMaintenance(ticket._id, diagnosisData);
      setIsDiagnosing(false);
      if (onUpdated) onUpdated(res.data);
    } catch (err) {
      alert('Failed to save diagnosis: ' + err.message);
    }
  };

  const handleStartRepair = async (type) => {
    try {
      const res = await api.startRepairMaintenance(ticket._id, {
        repairType: type || ticket.repairType || 'Internal IT Repair',
      });
      if (onUpdated) onUpdated(res.data);
    } catch (err) {
      alert('Failed to start repair: ' + err.message);
    }
  };

  const handlePoFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setServiceError('PO document must be smaller than 15MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setPoAttachment({
        fileName: file.name,
        fileUrl: ev.target.result,
        fileType: 'Purchase Order',
        fileSize: file.size,
        uploadedAt: new Date(),
      });
      setServiceError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveService = async () => {
    setServiceSaving(true);
    setServiceError(null);

    const isOutside = serviceData.isOutsideRepair || serviceData.repairType === 'Vendor Repair';
    if (isOutside) {
      if (!serviceData.vendor.trim()) {
        setServiceError('Please specify the Service Vendor for outside repair.');
        setServiceSaving(false);
        return;
      }
      if (!serviceData.poNumber.trim()) {
        setServiceError('PO Number is required for outside repair.');
        setServiceSaving(false);
        return;
      }
      if (!poAttachment || !poAttachment.fileUrl) {
        setServiceError('Outside repair ke liye Purchase Order (PO) document attach karna zaroori hai.');
        setServiceSaving(false);
        return;
      }
    }

    try {
      const payload = {
        repairType: serviceData.repairType,
        isOutsideRepair: isOutside,
        vendor: isOutside ? serviceData.vendor.trim() : '',
        serviceVendor: isOutside ? serviceData.vendor.trim() : '',
        poNumber: isOutside ? serviceData.poNumber.trim() : '',
        poAttachment: isOutside ? poAttachment : null,
        repairCost: parseFloat(serviceData.repairCost) || 0,
        serviceNotes: serviceData.serviceNotes,
      };

      const res = await api.updateMaintenance(ticket._id, payload);
      setIsEditingService(false);
      if (onUpdated) onUpdated(res.data);
    } catch (err) {
      setServiceError(err.message || 'Failed to save service and PO details');
    } finally {
      setServiceSaving(false);
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={onClose} style={{ zIndex: 100 }}>
        <div
          className="modal-content"
          onClick={(e) => e.stopPropagation()}
          style={{ maxWidth: '780px', width: '95vw' }}
        >
          {/* Header */}
          <div className="modal-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(245, 158, 11, 0.12)',
                  color: '#f59e0b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Wrench size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, fontFamily: 'var(--font-mono)' }}>
                    {ticket.maintenanceId}
                  </h3>
                  <MaintenanceStatusBadge status={ticket.status} size="sm" />
                  <span
                    style={{
                      fontSize: '0.72rem',
                      padding: '0.15rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      fontWeight: 700,
                      backgroundColor:
                        ticket.priority === 'High'
                          ? 'rgba(239, 68, 68, 0.12)'
                          : 'rgba(245, 158, 11, 0.12)',
                      color: ticket.priority === 'High' ? '#ef4444' : '#f59e0b',
                      border: `1px solid ${
                        ticket.priority === 'High'
                          ? 'rgba(239, 68, 68, 0.25)'
                          : 'rgba(245, 158, 11, 0.25)'
                      }`,
                    }}
                  >
                    {ticket.priority} Priority
                  </span>
                </div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.15rem 0 0 0' }}>
                  Reported on {new Date(ticket.reportedDate || ticket.createdAt).toLocaleDateString('en-GB')}
                </p>
              </div>
            </div>

            <button type="button" onClick={onClose} className="btn btn-ghost btn-icon btn-xs">
              <X size={16} />
            </button>
          </div>

          {/* Modal Body */}
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {/* Action Ribbon */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                flexWrap: 'wrap',
                gap: '0.65rem',
              }}
            >
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                Workflow Actions:
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                {ticket.status === 'Reported' && (
                  <button
                    type="button"
                    onClick={() => setIsDiagnosing(true)}
                    className="btn btn-sm"
                    style={{
                      backgroundColor: '#6366f1',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    Start Diagnosis
                  </button>
                )}

                {(ticket.status === 'Reported' || ticket.status === 'Under Diagnosis') && (
                  <button
                    type="button"
                    onClick={() => handleStartRepair('Internal IT Repair')}
                    className="btn btn-sm"
                    style={{
                      backgroundColor: '#f59e0b',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                    }}
                  >
                    Send to Repair
                  </button>
                )}

                {['Reported', 'Under Diagnosis', 'In Repair', 'Awaiting Vendor', 'Awaiting Parts', 'QC Pending'].includes(
                  ticket.status
                )}
                {['Reported', 'Under Diagnosis', 'In Repair', 'Awaiting Vendor', 'Awaiting Parts', 'QC Pending'].includes(
                  ticket.status
                ) && (
                  <button
                    type="button"
                    onClick={() => setShowQCModal(true)}
                    className="btn btn-sm"
                    style={{
                      backgroundColor: 'rgba(168, 85, 247, 0.12)',
                      color: '#a855f7',
                      border: '1px solid rgba(168, 85, 247, 0.3)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <ShieldCheck size={14} />
                    Perform QC Inspection
                  </button>
                )}

                {ticket.status === 'Ready' && (
                  <button
                    type="button"
                    onClick={() => setShowReturnModal(true)}
                    className="btn btn-primary btn-sm"
                    style={{
                      backgroundColor: '#0d9488',
                      borderColor: '#0d9488',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      boxShadow: '0 2px 8px rgba(13, 148, 136, 0.25)',
                    }}
                  >
                    <ArrowLeftRight size={14} />
                    Return / Complete Disposition
                  </button>
                )}
              </div>
            </div>

            {/* Grid Information */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
              {/* Asset Details */}
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--bg-surface-raised)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textTransform: 'uppercase',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Laptop size={15} color="#f59e0b" />
                  Equipment Details
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Make & Model:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {ticket.assetMake} {ticket.assetModel}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Asset Tag / ID:</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      {ticket.assetTag || 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Serial (SR):</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      {ticket.assetSerial || 'N/A'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Category:</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {ticket.assetCategory || 'Computing'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Custodian Details */}
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--bg-surface-raised)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textTransform: 'uppercase',
                    marginBottom: '0.75rem',
                  }}
                >
                  <User size={15} color="#3b82f6" />
                  Custodian & Report Info
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.78rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Custodian:</span>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {ticket.employeeName || 'Unassigned / Central Stock'}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Employee Code:</span>
                    <span style={{ color: 'var(--text-primary)' }}>{ticket.empCode || 'N/A'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Department:</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{ticket.department || 'Vitromed'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Reported By:</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{ticket.reportedBy || 'IT Staff'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Issue Description */}
            <div
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface-raised)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  textTransform: 'uppercase',
                  marginBottom: '0.5rem',
                }}
              >
                <AlertCircle size={15} color="#f59e0b" />
                Issue Description & Symptoms
              </div>
              <p
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-canvas)',
                  border: '1px solid var(--border-default)',
                  margin: 0,
                }}
              >
                {ticket.issueDescription}
              </p>
            </div>

            {/* Diagnosis Section */}
            <div
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-default)',
                backgroundColor: 'var(--bg-surface-raised)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.75rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textTransform: 'uppercase',
                  }}
                >
                  <Activity size={15} color="#6366f1" />
                  Technical Diagnosis
                </div>
                {!isDiagnosing && (
                  <button
                    type="button"
                    onClick={() => setIsDiagnosing(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '0.75rem',
                      color: '#6366f1',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Edit Diagnosis
                  </button>
                )}
              </div>

              {isDiagnosing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div>
                    <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                      Diagnosis Findings
                    </label>
                    <input
                      type="text"
                      value={diagnosisData.diagnosis}
                      onChange={(e) => setDiagnosisData({ ...diagnosisData, diagnosis: e.target.value })}
                      placeholder="e.g. Defective cooling fan causing thermal throttling"
                      className="form-input"
                      style={{ fontSize: '0.8rem' }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                        Root Cause
                      </label>
                      <input
                        type="text"
                        value={diagnosisData.rootCause}
                        onChange={(e) => setDiagnosisData({ ...diagnosisData, rootCause: e.target.value })}
                        placeholder="e.g. Dust clogging / bearing failure"
                        className="form-input"
                        style={{ fontSize: '0.8rem' }}
                      />
                    </div>
                    <div>
                      <label className="form-label" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                        Recommended Action
                      </label>
                      <input
                        type="text"
                        value={diagnosisData.recommendedAction}
                        onChange={(e) => setDiagnosisData({ ...diagnosisData, recommendedAction: e.target.value })}
                        placeholder="e.g. Fan replacement and thermal paste refresh"
                        className="form-input"
                        style={{ fontSize: '0.8rem' }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setIsDiagnosing(false)}
                      className="btn btn-outline btn-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveDiagnosis}
                      className="btn btn-primary btn-xs"
                      style={{ backgroundColor: '#6366f1', borderColor: '#6366f1' }}
                    >
                      Save Diagnosis
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.78rem' }}>
                  <div
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-default)',
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                      Finding:
                    </span>
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {ticket.diagnosis || 'Pending technical inspection'}
                    </strong>
                  </div>
                  <div
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-default)',
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                      Root Cause:
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>{ticket.rootCause || 'N/A'}</span>
                  </div>
                  <div
                    style={{
                      padding: '0.65rem 0.85rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--bg-canvas)',
                      border: '1px solid var(--border-default)',
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                      Action:
                    </span>
                    <span style={{ color: 'var(--text-secondary)' }}>{ticket.recommendedAction || 'N/A'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Repair & QC Summary */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
              {/* Service, Outside Repair & PO Details Card */}
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--bg-surface-raised)',
                  fontSize: '0.78rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.2rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      textTransform: 'uppercase',
                    }}
                  >
                    <Truck size={15} color="#0284c7" />
                    Service & Purchase Order (PO) Details
                  </div>
                  {!isEditingService && (
                    <button
                      type="button"
                      onClick={() => {
                        setServiceData({
                          repairType: ticket.repairType || 'Internal IT Repair',
                          isOutsideRepair: Boolean(ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair'),
                          vendor: ticket.vendor || ticket.serviceVendor || '',
                          poNumber: ticket.poNumber || '',
                          repairCost: ticket.repairCost || ticket.cost || 0,
                          serviceNotes: ticket.serviceNotes || '',
                        });
                        setPoAttachment(ticket.poAttachment || null);
                        setServiceError(null);
                        setIsEditingService(true);
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '0.75rem',
                        color: '#0284c7',
                        fontWeight: 600,
                        cursor: 'pointer',
                        textDecoration: 'underline',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                      }}
                    >
                      <Edit2 size={12} />
                      Edit Service & PO
                    </button>
                  )}
                </div>

                {isEditingService ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {serviceError && (
                      <div
                        style={{
                          padding: '0.5rem 0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          color: '#ef4444',
                          fontSize: '0.75rem',
                        }}
                      >
                        {serviceError}
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                          Repair Pathway
                        </label>
                        <select
                          value={serviceData.repairType}
                          onChange={(e) => {
                            const val = e.target.value;
                            setServiceData({
                              ...serviceData,
                              repairType: val,
                              isOutsideRepair: val === 'Vendor Repair' ? true : serviceData.isOutsideRepair,
                            });
                          }}
                          className="form-select"
                          style={{ fontSize: '0.78rem' }}
                        >
                          <option value="Internal IT Repair">Internal IT Support</option>
                          <option value="Vendor Repair">External Vendor Service (Outside)</option>
                          <option value="Warranty Repair">Warranty Service</option>
                          <option value="Replacement">Replacement</option>
                        </select>
                      </div>

                      <div>
                        <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                          Service Vendor / Partner
                        </label>
                        <input
                          type="text"
                          value={serviceData.vendor}
                          onChange={(e) => setServiceData({ ...serviceData, vendor: e.target.value })}
                          placeholder="Vendor Name"
                          className="form-input"
                          style={{ fontSize: '0.78rem' }}
                        />
                      </div>
                    </div>

                    {/* Outside repair checkbox */}
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.45rem',
                        fontSize: '0.76rem',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={serviceData.isOutsideRepair || serviceData.repairType === 'Vendor Repair'}
                        onChange={(e) => setServiceData({ ...serviceData, isOutsideRepair: e.target.checked })}
                      />
                      <span>Equipment Repaired Outside (Requires PO Attachment)</span>
                    </label>

                    {(serviceData.isOutsideRepair || serviceData.repairType === 'Vendor Repair') && (
                      <div
                        style={{
                          padding: '0.65rem',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'rgba(245, 158, 11, 0.08)',
                          border: '1px dashed #f59e0b',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.5rem',
                        }}
                      >
                        <div>
                          <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                            Purchase Order (PO) Number <span style={{ color: '#ef4444' }}>*</span>
                          </label>
                          <input
                            type="text"
                            value={serviceData.poNumber}
                            onChange={(e) => setServiceData({ ...serviceData, poNumber: e.target.value })}
                            placeholder="e.g. PO-VIT-2026-0042"
                            className="form-input"
                            style={{ fontSize: '0.78rem' }}
                          />
                        </div>

                        <div>
                          <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                            PO Document Attachment (PDF / Image) <span style={{ color: '#ef4444' }}>*</span>
                          </label>

                          {poAttachment ? (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                padding: '0.4rem 0.65rem',
                                borderRadius: 'var(--radius-sm)',
                                backgroundColor: 'var(--bg-canvas)',
                                border: '1px solid var(--border-default)',
                                fontSize: '0.72rem',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', minWidth: 0, flex: 1 }}>
                                <FileText size={14} color="#f59e0b" />
                                <span style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {poAttachment.fileName}
                                </span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                                <button
                                  type="button"
                                  onClick={() => openAttachmentDocument(poAttachment)}
                                  className="btn btn-ghost btn-xs btn-icon"
                                  title="View Document"
                                  style={{ color: '#0284c7' }}
                                >
                                  <ExternalLink size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPoAttachment(null)}
                                  className="btn btn-ghost btn-xs btn-icon"
                                  title="Remove PO Attachment"
                                  style={{ color: '#ef4444' }}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <label
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.35rem',
                                padding: '0.45rem',
                                borderRadius: 'var(--radius-sm)',
                                border: '1px dashed #f59e0b',
                                cursor: 'pointer',
                                color: '#f59e0b',
                                fontSize: '0.72rem',
                                fontWeight: 600,
                              }}
                            >
                              <Upload size={13} />
                              <span>Upload PO Copy (PDF / Image) *</span>
                              <input
                                type="file"
                                accept=".pdf,image/*"
                                onChange={handlePoFileUpload}
                                style={{ display: 'none' }}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                          Repair Cost (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={serviceData.repairCost}
                          onChange={(e) => setServiceData({ ...serviceData, repairCost: e.target.value })}
                          className="form-input"
                          style={{ fontSize: '0.78rem' }}
                        />
                      </div>
                      <div>
                        <label className="form-label" style={{ fontSize: '0.72rem', marginBottom: '0.2rem' }}>
                          Service Notes
                        </label>
                        <input
                          type="text"
                          value={serviceData.serviceNotes}
                          onChange={(e) => setServiceData({ ...serviceData, serviceNotes: e.target.value })}
                          placeholder="e.g. Screen replaced"
                          className="form-input"
                          style={{ fontSize: '0.78rem' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.45rem', marginTop: '0.35rem' }}>
                      <button
                        type="button"
                        onClick={() => setIsEditingService(false)}
                        className="btn btn-outline btn-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveService}
                        disabled={serviceSaving}
                        className="btn btn-primary btn-xs"
                        style={{ backgroundColor: '#0284c7', borderColor: '#0284c7', color: '#fff' }}
                      >
                        {serviceSaving ? 'Saving...' : 'Save Details'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Repair Pathway:</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{ticket.repairType || 'Internal IT'}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Repair Source:</span>
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          padding: '0.1rem 0.45rem',
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: (ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair')
                            ? 'rgba(245, 158, 11, 0.12)'
                            : 'rgba(13, 148, 136, 0.12)',
                          color: (ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair')
                            ? '#f59e0b'
                            : '#0d9488',
                        }}
                      >
                        {(ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair')
                          ? 'Outside Vendor Repair'
                          : 'In-House IT Repair'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Service Vendor:</span>
                      <span style={{ color: 'var(--text-primary)' }}>{ticket.vendor || ticket.serviceVendor || 'Internal IT'}</span>
                    </div>

                    {/* PO Number */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Purchase Order (PO):</span>
                      {ticket.poNumber ? (
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {ticket.poNumber}
                        </span>
                      ) : (ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair') ? (
                        <span style={{ color: '#ef4444', fontWeight: 600, fontSize: '0.72rem' }}>
                          PO Missing!
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>N/A (Internal)</span>
                      )}
                    </div>

                    {/* Attached PO Document */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>PO Document:</span>
                      {ticket.poAttachment?.fileUrl ? (
                        <button
                          type="button"
                          onClick={() => openAttachmentDocument(ticket.poAttachment)}
                          style={{
                            background: 'none',
                            border: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            color: '#0284c7',
                            fontWeight: 700,
                            cursor: 'pointer',
                            fontSize: '0.74rem',
                            padding: 0,
                          }}
                          title="Open attached PO file"
                        >
                          <Paperclip size={13} color="#0284c7" />
                          <span>{ticket.poAttachment.fileName || 'View PO Document'}</span>
                          <ExternalLink size={12} />
                        </button>
                      ) : (ticket.isOutsideRepair || ticket.repairType === 'Vendor Repair') ? (
                        <button
                          type="button"
                          onClick={() => {
                            setServiceData({
                              repairType: ticket.repairType || 'Vendor Repair',
                              isOutsideRepair: true,
                              vendor: ticket.vendor || ticket.serviceVendor || '',
                              poNumber: ticket.poNumber || '',
                              repairCost: ticket.repairCost || ticket.cost || 0,
                              serviceNotes: ticket.serviceNotes || '',
                            });
                            setPoAttachment(null);
                            setIsEditingService(true);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#ef4444',
                            fontWeight: 700,
                            fontSize: '0.72rem',
                            cursor: 'pointer',
                            textDecoration: 'underline',
                          }}
                        >
                          + Attach PO Now
                        </button>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>None</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Repair Cost:</span>
                      <strong style={{ color: '#0d9488' }}>₹{ticket.repairCost || ticket.cost || 0}</strong>
                    </div>
                  </div>
                )}
              </div>

              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--bg-surface-raised)',
                  fontSize: '0.78rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.45rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textTransform: 'uppercase',
                    marginBottom: '0.25rem',
                  }}
                >
                  <ShieldCheck size={15} color="#a855f7" />
                  QC & Inspection Results
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>QC Status:</span>
                  <span
                    style={{
                      fontWeight: 700,
                      padding: '0.15rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor:
                        ticket.qcResult === 'Passed'
                          ? 'rgba(13, 148, 136, 0.12)'
                          : ticket.qcResult === 'Failed'
                          ? 'rgba(239, 68, 68, 0.12)'
                          : 'var(--bg-canvas)',
                      color:
                        ticket.qcResult === 'Passed'
                          ? '#0d9488'
                          : ticket.qcResult === 'Failed'
                          ? '#ef4444'
                          : 'var(--text-muted)',
                      border: `1px solid ${
                        ticket.qcResult === 'Passed'
                          ? 'rgba(13, 148, 136, 0.25)'
                          : ticket.qcResult === 'Failed'
                          ? 'rgba(239, 68, 68, 0.25)'
                          : 'var(--border-default)'
                      }`,
                    }}
                  >
                    {ticket.qcResult || 'Not Tested'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>QC Notes:</span>
                  <span style={{ color: 'var(--text-secondary)', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ticket.qcNotes || 'N/A'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Inspector:</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{ticket.qcBy || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Timeline History */}
            {ticket.history && ticket.history.length > 0 && (
              <div
                style={{
                  padding: '1rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-default)',
                  backgroundColor: 'var(--bg-surface-raised)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    textTransform: 'uppercase',
                    marginBottom: '0.75rem',
                  }}
                >
                  <Clock size={15} color="var(--text-muted)" />
                  Activity History & Audit Trail
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {ticket.history.map((h, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.75rem',
                        fontSize: '0.75rem',
                        borderLeft: '2px solid var(--border-strong)',
                        paddingLeft: '0.65rem',
                      }}
                    >
                      <div style={{ minWidth: '110px', color: 'var(--text-muted)' }}>
                        {new Date(h.date).toLocaleString('en-GB', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </div>
                      <div>
                        <strong style={{ color: 'var(--text-primary)', marginRight: '0.4rem' }}>
                          {h.action}
                        </strong>
                        <span style={{ color: 'var(--text-secondary)' }}>{h.details}</span>
                        {h.performedBy && (
                          <span style={{ color: 'var(--text-muted)', marginLeft: '0.4rem' }}>
                            by {h.performedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showQCModal && (
        <MaintenanceQCModal
          isOpen={showQCModal}
          ticket={ticket}
          onClose={() => setShowQCModal(false)}
          onSuccess={(updated) => {
            setShowQCModal(false);
            if (onUpdated) onUpdated(updated);
          }}
        />
      )}

      {showReturnModal && (
        <MaintenanceReturnModal
          isOpen={showReturnModal}
          ticket={ticket}
          onClose={() => setShowReturnModal(false)}
          onSuccess={(updated) => {
            setShowReturnModal(false);
            if (onUpdated) onUpdated(updated.maintenance || updated);
          }}
        />
      )}
    </>
  );
}
