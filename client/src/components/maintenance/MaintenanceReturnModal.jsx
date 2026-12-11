import React, { useState } from 'react';
import {
  ArrowLeftRight,
  X,
  AlertTriangle,
  Package,
  UserCheck,
  Trash2,
  Upload,
  FileText,
  ExternalLink,
  Wrench,
} from 'lucide-react';
import { api } from '../../services/api';
import { openAttachmentDocument } from '../../utils/format';

export default function MaintenanceReturnModal({ isOpen, onClose, ticket, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [disposition, setDisposition] = useState(
    ticket?.employeeName ? 'Return to Employee' : 'Return to Stock'
  );
  const [serviceNotes, setServiceNotes] = useState(ticket?.serviceNotes || '');
  const [repairCost, setRepairCost] = useState(ticket?.repairCost || 0);

  const initialIsOutside = Boolean(
    ticket?.isOutsideRepair || ticket?.repairType === 'Vendor Repair' || ticket?.vendor
  );
  const [isOutsideRepair, setIsOutsideRepair] = useState(initialIsOutside);
  const [vendor, setVendor] = useState(ticket?.vendor || ticket?.serviceVendor || '');
  const [poNumber, setPoNumber] = useState(ticket?.poNumber || '');
  const [poAttachment, setPoAttachment] = useState(ticket?.poAttachment || null);

  if (!isOpen || !ticket) return null;

  const handlePoFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setError('PO document must be smaller than 15MB');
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
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isOutsideRepair) {
      if (!vendor.trim()) {
        setError('Please enter the Outside Service Vendor / Partner name.');
        return;
      }
      if (!poNumber.trim()) {
        setError('Purchase Order (PO) Number is required for outside repairs.');
        return;
      }
      if (!poAttachment || !poAttachment.fileUrl) {
        setError('Outside repair ke liye Purchase Order (PO) copy attach karna anivarya hai. Please upload the PO document.');
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const res = await api.completeMaintenance(ticket._id, {
        finalDisposition: disposition,
        serviceNotes,
        repairCost: Number(repairCost) || 0,
        isOutsideRepair,
        vendor: isOutsideRepair ? vendor.trim() : '',
        serviceVendor: isOutsideRepair ? vendor.trim() : '',
        poNumber: isOutsideRepair ? poNumber.trim() : '',
        poAttachment: isOutsideRepair ? poAttachment : null,
        actorName: 'IT Admin',
      });
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to complete maintenance return');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{ zIndex: 1200 }}>
      <div
        className="modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '560px', width: '95vw' }}
      >
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(13, 148, 136, 0.12)',
                color: '#0d9488',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ArrowLeftRight size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                Maintenance Return & Disposition
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0 }}>
                Restore equipment to custodian, central stock, or decommission
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon btn-xs">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && (
              <div
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  color: '#ef4444',
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            {/* Equipment Recap */}
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-surface-raised)',
                border: '1px solid var(--border-default)',
                fontSize: '0.78rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Equipment:</span>
                <strong style={{ color: 'var(--text-primary)' }}>
                  {ticket.assetMake} {ticket.assetModel} ({ticket.assetTag || ticket.assetSerial})
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Original Custodian:</span>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {ticket.employeeName || 'Unassigned (Central Stock)'}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>QC Evaluation:</span>
                <span style={{ color: '#0d9488', fontWeight: 700 }}>
                  {ticket.qcResult || 'Passed & Ready'}
                </span>
              </div>
            </div>

            {/* Disposition Selector */}
            <div>
              <label className="form-label" style={{ fontWeight: 700, marginBottom: '0.45rem' }}>
                Final Disposition Action <span style={{ color: '#ef4444' }}>*</span>
              </label>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {ticket.employeeName && (
                  <div
                    onClick={() => setDisposition('Return to Employee')}
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: 'var(--radius-lg)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease',
                      backgroundColor:
                        disposition === 'Return to Employee'
                          ? 'rgba(13, 148, 136, 0.08)'
                          : 'var(--bg-canvas)',
                      border:
                        disposition === 'Return to Employee'
                          ? '2px solid #0d9488'
                          : '1px solid var(--border-default)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <UserCheck size={18} color="#0d9488" />
                      <div>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          Return to {ticket.employeeName}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          Restores asset status to "Assigned" under custodian
                        </div>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="disposition"
                      checked={disposition === 'Return to Employee'}
                      onChange={() => setDisposition('Return to Employee')}
                      style={{ cursor: 'pointer' }}
                    />
                  </div>
                )}

                <div
                  onClick={() => setDisposition('Return to Stock')}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                    backgroundColor:
                      disposition === 'Return to Stock'
                        ? 'rgba(59, 130, 246, 0.08)'
                        : 'var(--bg-canvas)',
                    border:
                      disposition === 'Return to Stock'
                        ? '2px solid #3b82f6'
                        : '1px solid var(--border-default)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Package size={18} color="#3b82f6" />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Return to Central Stock (Available)
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Unlinks custodian; makes asset available for future allocations
                      </div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="disposition"
                    checked={disposition === 'Return to Stock'}
                    onChange={() => setDisposition('Return to Stock')}
                    style={{ cursor: 'pointer' }}
                  />
                </div>

                <div
                  onClick={() => setDisposition('Retire')}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-lg)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                    backgroundColor:
                      disposition === 'Retire'
                        ? 'rgba(239, 68, 68, 0.08)'
                        : 'var(--bg-canvas)',
                    border:
                      disposition === 'Retire'
                        ? '2px solid #ef4444'
                        : '1px solid var(--border-default)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Trash2 size={18} color="#ef4444" />
                    <div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        Retire / Decommission Asset
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        Permanently mark hardware as Retired / Scrapped
                      </div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="disposition"
                    checked={disposition === 'Retire'}
                    onChange={() => setDisposition('Retire')}
                    style={{ cursor: 'pointer' }}
                  />
                </div>
              </div>
            </div>

            {/* REPAIR SOURCE & OUTSIDE REPAIR PO SECTION */}
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: isOutsideRepair ? 'rgba(245, 158, 11, 0.06)' : 'var(--bg-canvas)',
                border: isOutsideRepair ? '1.5px solid rgba(245, 158, 11, 0.35)' : '1px solid var(--border-default)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Wrench size={15} color={isOutsideRepair ? '#f59e0b' : 'var(--text-muted)'} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Repair Source & Service Type
                  </span>
                </div>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    padding: '0.1rem 0.45rem',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: isOutsideRepair ? 'rgba(245, 158, 11, 0.15)' : 'var(--bg-surface)',
                    color: isOutsideRepair ? '#f59e0b' : 'var(--text-muted)',
                  }}
                >
                  {isOutsideRepair ? 'Outside Repair (PO Required)' : 'Internal IT'}
                </span>
              </div>

              {/* Radio selector for Internal vs Outside */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div
                  onClick={() => setIsOutsideRepair(false)}
                  style={{
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: !isOutsideRepair ? '2px solid #0d9488' : '1px solid var(--border-default)',
                    backgroundColor: !isOutsideRepair ? 'rgba(13, 148, 136, 0.08)' : 'var(--bg-canvas)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <input
                    type="radio"
                    name="repairSource"
                    checked={!isOutsideRepair}
                    onChange={() => setIsOutsideRepair(false)}
                    style={{ cursor: 'pointer' }}
                  />
                  <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Internal IT Repair
                  </div>
                </div>

                <div
                  onClick={() => setIsOutsideRepair(true)}
                  style={{
                    padding: '0.5rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    border: isOutsideRepair ? '2px solid #f59e0b' : '1px solid var(--border-default)',
                    backgroundColor: isOutsideRepair ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg-canvas)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <input
                    type="radio"
                    name="repairSource"
                    checked={isOutsideRepair}
                    onChange={() => setIsOutsideRepair(true)}
                    style={{ cursor: 'pointer' }}
                  />
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: isOutsideRepair ? '#f59e0b' : 'var(--text-primary)' }}>
                    Outside / Vendor Repair
                  </div>
                </div>
              </div>

              {/* IF OUTSIDE REPAIR: MANDATORY VENDOR, PO #, AND ATTACHMENT */}
              {isOutsideRepair && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.25rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.65rem' }}>
                    <div>
                      <label className="form-label" style={{ fontWeight: 600, fontSize: '0.76rem', marginBottom: '0.25rem' }}>
                        Service Vendor / Partner <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={vendor}
                        onChange={(e) => setVendor(e.target.value)}
                        placeholder="e.g. Dell Authorized Service, Apex"
                        className="form-input"
                        style={{ fontSize: '0.8rem' }}
                      />
                    </div>

                    <div>
                      <label className="form-label" style={{ fontWeight: 600, fontSize: '0.76rem', marginBottom: '0.25rem' }}>
                        Purchase Order (PO) Number <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="text"
                        value={poNumber}
                        onChange={(e) => setPoNumber(e.target.value)}
                        placeholder="e.g. PO-VIT-2026-0042"
                        className="form-input"
                        style={{ fontSize: '0.8rem' }}
                      />
                    </div>
                  </div>

                  {/* PO Document Attachment */}
                  <div>
                    <label className="form-label" style={{ fontWeight: 600, fontSize: '0.76rem', marginBottom: '0.25rem' }}>
                      Attach PO Document (PDF / Image) <span style={{ color: '#ef4444' }}>*</span>
                    </label>

                    {poAttachment ? (
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.5rem 0.75rem',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--bg-canvas)',
                          border: '1px solid var(--border-default)',
                          fontSize: '0.75rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', minWidth: 0, flex: 1, marginRight: '0.5rem' }}>
                          <FileText size={16} color="#f59e0b" style={{ flexShrink: 0 }} />
                          <span
                            style={{
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                            title={poAttachment.fileName}
                          >
                            {poAttachment.fileName}
                          </span>
                          {poAttachment.fileSize && (
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                              ({Math.round(poAttachment.fileSize / 1024)} KB)
                            </span>
                          )}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
                          <button
                            type="button"
                            onClick={() => openAttachmentDocument(poAttachment)}
                            className="btn btn-ghost btn-xs btn-icon"
                            title="Preview Attached PO"
                            style={{ color: '#0284c7' }}
                          >
                            <ExternalLink size={14} />
                          </button>
                          <label
                            className="btn btn-ghost btn-xs btn-icon"
                            title="Replace PO File"
                            style={{ cursor: 'pointer', color: '#f59e0b' }}
                          >
                            <Upload size={14} />
                            <input
                              type="file"
                              accept=".pdf,image/*"
                              onChange={handlePoFileUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setPoAttachment(null)}
                            className="btn btn-ghost btn-xs btn-icon"
                            title="Remove PO Attachment"
                            style={{ color: '#ef4444' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.45rem',
                          padding: '0.6rem 0.85rem',
                          borderRadius: 'var(--radius-md)',
                          border: '1.5px dashed #f59e0b',
                          backgroundColor: 'rgba(245, 158, 11, 0.05)',
                          cursor: 'pointer',
                          color: '#f59e0b',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <Upload size={15} />
                        <span>Upload Purchase Order (PO) Copy *</span>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          onChange={handlePoFileUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                    )}
                    <span style={{ fontSize: '0.7rem', color: '#ef4444', display: 'block', marginTop: '0.2rem' }}>
                      * Agar outside se repair hua hai toh uska PO attach karna zaroori hai.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Cost & Service Notes */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
              <div>
                <label className="form-label" style={{ fontWeight: 600, marginBottom: '0.35rem' }}>
                  Total Repair Cost (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={repairCost}
                  onChange={(e) => setRepairCost(e.target.value)}
                  placeholder="0"
                  className="form-input"
                  style={{ fontSize: '0.8rem' }}
                />
              </div>

              <div>
                <label className="form-label" style={{ fontWeight: 600, marginBottom: '0.35rem' }}>
                  Service Completion Notes
                </label>
                <input
                  type="text"
                  value={serviceNotes}
                  onChange={(e) => setServiceNotes(e.target.value)}
                  placeholder="e.g. Battery replaced, burn-in tested"
                  className="form-input"
                  style={{ fontSize: '0.8rem' }}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="modal-footer">
            <button type="button" onClick={onClose} className="btn btn-outline btn-sm">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-sm"
              style={{
                backgroundColor: '#0d9488',
                borderColor: '#0d9488',
                color: '#ffffff',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              {loading ? 'Completing...' : 'Complete & Return Asset'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
