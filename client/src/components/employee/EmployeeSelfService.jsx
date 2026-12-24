import React, { useState, useEffect, useMemo } from 'react';
import {
  Laptop,
  Monitor,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Building2,
  Mail,
  MapPin,
  X,
  Send,
  Boxes,
  ArrowRightLeft,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../common/Toast';
import LoadingSpinner from '../common/LoadingAnimation';
import { useAuth } from '../../context/AuthContext';
import { isComputingDevice } from '../../constants/specifications';

export default function EmployeeSelfService({ onRefresh }) {
  const { user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [myAssets, setMyAssets] = useState([]);
  const [commonAssets, setCommonAssets] = useState([]);
  const [assetScopeTab, setAssetScopeTab] = useState('personal');
  const [commonDeptFilter, setCommonDeptFilter] = useState('All');
  const [pendingTransfers, setPendingTransfers] = useState([]);
  const [acknowledgingTransferId, setAcknowledgingTransferId] = useState(null);
  const [acknowledgingAssetId, setAcknowledgingAssetId] = useState(null);
  const [selectedAssetForIssue, setSelectedAssetForIssue] = useState(null);
  const [issueDescription, setIssueDescription] = useState('');
  const [issueCategory, setIssueCategory] = useState('Hardware Performance');
  const [submittingIssue, setSubmittingIssue] = useState(false);
  const [deviceTypeFilter, setDeviceTypeFilter] = useState('All');

  const hodDepartmentNames = useMemo(() => {
    const set = new Set();
    (user?.hodDepartments || []).forEach((h) => {
      if (h?.name) set.add(h.name);
    });
    commonAssets.forEach((a) => {
      const deptName = a.commonAssetDepartment || a.department;
      if (deptName) set.add(deptName);
    });
    return Array.from(set).sort();
  }, [user?.hodDepartments, commonAssets]);

  const isHodUser = hodDepartmentNames.length > 0;
  const activeTabAssets = assetScopeTab === 'common' && isHodUser ? commonAssets : myAssets;

  const deviceTypeOptions = useMemo(() => {
    const set = new Set();
    activeTabAssets.forEach((a) => {
      const dt = (a.deviceType || '').trim();
      if (dt) set.add(dt);
    });
    return Array.from(set).sort();
  }, [activeTabAssets]);

  const filteredMyAssets = useMemo(() => {
    return activeTabAssets.filter((a) => {
      if (deviceTypeFilter !== 'All' && (a.deviceType || '').trim() !== deviceTypeFilter) return false;
      if (assetScopeTab === 'common' && commonDeptFilter !== 'All') {
        const deptName = a.commonAssetDepartment || a.department || '';
        if (deptName !== commonDeptFilter) return false;
      }
      return true;
    });
  }, [activeTabAssets, deviceTypeFilter, assetScopeTab, commonDeptFilter]);

  // Fetch logged in employee's assets and pending incoming transfers
  const fetchMyAssets = async () => {
    setLoading(true);
    try {
      const [allAssetsRes, transfersRes] = await Promise.all([
        api.getAssets(),
        api.getTransfers(),
      ]);
      const assetsList = allAssetsRes?.data || allAssetsRes || [];
      const transfersList = transfersRes?.data || transfersRes || [];

      const cleanVal = (v) => {
        const s = String(v || '').trim().toLowerCase();
        return s && !['n/a', 'na', 'n\\a', 'none', '-', '--', 'null'].includes(s) ? s : '';
      };
      const userEmail = cleanVal(user?.email);
      const userEmpId = cleanVal(user?.employeeId || user?.empCode);
      const userName = cleanVal(user?.name);

      const hodDepts = Array.isArray(user?.hodDepartments) ? user.hodDepartments : [];
      const hodSlotIds = new Set(hodDepts.map((h) => String(h.hodAccountEmployeeId || '')));
      const hodSlotCodes = new Set(hodDepts.map((h) => cleanVal(h.hodAccountCode)));
      const hodSlotNames = new Set(hodDepts.map((h) => cleanVal(h.hodAccountName)));

      // Split personal vs department common assets
      const personalList = [];
      const commonList = [];
      assetsList.forEach((a) => {
        const aMail = cleanVal(a.mailId);
        const aCode = cleanVal(a.empCode);
        const aUser = cleanVal(a.userName);
        const aEmpId = a.assignedEmployeeId ? String(a.assignedEmployeeId) : '';
        const isCommon =
          Boolean(a.isDepartmentCommonAsset) ||
          (aEmpId && hodSlotIds.has(aEmpId)) ||
          (aCode && hodSlotCodes.has(aCode)) ||
          (aUser && hodSlotNames.has(aUser));
        if (isCommon) {
          commonList.push(a);
        } else if (
          (userEmail && aMail === userEmail) ||
          (userEmpId && aCode === userEmpId) ||
          (userName && aUser === userName)
        ) {
          personalList.push(a);
        }
      });

      // Match active incoming transfers targeted to this user or their HOD slots
      const activeStatuses = ['Pending', 'Approved', 'Handover Pending', 'Acknowledgement Pending'];
      const matchingTransfers = transfersList.filter((t) => {
        if (!activeStatuses.includes(t.status)) return false;
        const toMail = cleanVal(t.toEmail);
        const toCode = cleanVal(t.toEmpCode);
        const toId = cleanVal(t.toEmployeeId);
        const toName = cleanVal(t.toEmployeeName);
        const isHodTransfer =
          Boolean(t.isDepartmentCommonTransfer) ||
          (t.toEmployeeId && hodSlotIds.has(String(t.toEmployeeId))) ||
          (toCode && hodSlotCodes.has(toCode)) ||
          (toId && hodSlotCodes.has(toId)) ||
          (toName && hodSlotNames.has(toName));
        if (isHodTransfer) return true;
        if (userEmail && toMail === userEmail) return true;
        if (userEmpId && (toCode === userEmpId || toId === userEmpId)) return true;
        if (userName && toName === userName) return true;
        return false;
      });

      setMyAssets(personalList);
      setCommonAssets(commonList);
      setPendingTransfers(matchingTransfers);
    } catch (err) {
      toast.error('Could not load assigned assets: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyAssets();
  }, [user]);

  // Handle incoming transfer acknowledgement
  const handleAcknowledgeTransfer = async (transfer) => {
    setAcknowledgingTransferId(transfer.transferId || transfer._id);
    try {
      await api.acknowledgeTransfer(transfer.transferId || transfer._id, {
        actorName: user?.name || transfer.toEmployeeName || 'Employee',
        notes: `Transfer acknowledged by ${user?.name || 'Employee'} on ${new Date().toLocaleDateString('en-GB')}`,
      });
      toast.success(
        `Asset ${transfer.assetTag || transfer.assetSerial} custody acknowledged!`,
        'Transfer Completed'
      );
      fetchMyAssets();
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error('Failed to acknowledge transfer: ' + err.message);
    } finally {
      setAcknowledgingTransferId(null);
    }
  };

  // Handle receipt acknowledgement
  const handleAcknowledge = async (asset) => {
    setAcknowledgingAssetId(asset._id);
    try {
      const res = await api.acknowledgeAssetReceipt(asset._id, {
        notes: `Acknowledged by ${user?.name || 'Employee'} on ${new Date().toLocaleDateString('en-GB')}`,
        actorName: user?.name || 'Employee',
      });
      const markAck = (prev) =>
        prev.map((a) =>
          a._id === asset._id
            ? { ...a, receiptAcknowledged: true, receiptAcknowledgedAt: new Date().toISOString() }
            : a
        );
      setMyAssets(markAck);
      setCommonAssets(markAck);
      setPendingTransfers((prev) =>
        prev.filter(
          (t) =>
            String(t.assetId || '') !== String(asset._id || '') &&
            (t.assetTag || '').toLowerCase() !== (asset.assetNo || '').toLowerCase()
        )
      );
      if (res?.alreadyAcknowledged) {
        toast.info(`Asset ${asset.assetNo} receipt is already confirmed.`);
      } else {
        toast.success(`Asset ${asset.assetNo} acknowledged successfully!`, 'Receipt Confirmed');
      }
      fetchMyAssets();
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error('Failed to acknowledge: ' + err.message);
    } finally {
      setAcknowledgingAssetId(null);
    }
  };

  // Handle issue submission
  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    if (!selectedAssetForIssue || !issueDescription.trim()) return;

    setSubmittingIssue(true);
    try {
      await api.reportAssetIssue(selectedAssetForIssue._id, {
        issueDescription: issueDescription.trim(),
        issueCategory,
        priority: 'Medium',
        employeeName: user?.name || selectedAssetForIssue.userName || 'Employee',
        reportedBy: user?.name || 'Employee',
      });

      toast.success('Support ticket submitted to IT Maintenance Helpdesk!', 'Ticket Created');
      setSelectedAssetForIssue(null);
      setIssueDescription('');
      fetchMyAssets();
    } catch (err) {
      toast.error('Failed to submit ticket: ' + err.message);
    } finally {
      setSubmittingIssue(false);
    }
  };

  return (
    <div style={{ padding: '1.5rem 2rem 4rem', maxWidth: '1280px', margin: '0 auto' }}>
      {/* Employee Profile Header Card */}
      <div className="dash-hero-banner" style={{ marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem',
                fontWeight: 800,
                border: '1px solid var(--status-assigned-border)',
              }}
            >
              {(user?.name || 'E').charAt(0).toUpperCase()}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  {user?.name || 'Employee'}
                </h1>
                <span className="badge badge-available">Active Staff</span>
                {isHodUser && (
                  <span
                    className="badge"
                    style={{
                      backgroundColor: 'rgba(139, 92, 246, 0.14)',
                      color: '#7c3aed',
                      border: '1px solid rgba(139, 92, 246, 0.28)',
                    }}
                  >
                    HOD • {hodDepartmentNames.join(', ')}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.35rem', fontSize: '0.8rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Mail size={13} color="var(--primary)" />
                  {user?.email || 'N/A'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <Building2 size={13} color="var(--primary)" />
                  {user?.department || 'Vitromed Operations'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <MapPin size={13} color="var(--primary)" />
                  Vitromed Facility (22Godam)
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div
              style={{
                padding: '0.75rem 1.25rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--primary-light)',
                border: '1px solid var(--status-assigned-border)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>My Assets</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1.1, marginTop: '0.2rem' }}>
                {myAssets.length} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}>Items</span>
              </div>
            </div>
            {isHodUser && (
              <div
                style={{
                  padding: '0.75rem 1.25rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(139, 92, 246, 0.1)',
                  border: '1px solid rgba(139, 92, 246, 0.25)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.72rem', color: '#7c3aed', fontWeight: 600, textTransform: 'uppercase' }}>Common Assets</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#7c3aed', lineHeight: 1.1, marginTop: '0.2rem' }}>
                  {commonAssets.length} <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-muted)' }}>Items</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pending Incoming Transfer Acknowledgements Alert */}
      {pendingTransfers.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <ArrowRightLeft size={18} color="#fb923c" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#fb923c', margin: 0 }}>
              Incoming Asset Transfers Awaiting Your Acknowledgement ({pendingTransfers.length})
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '1rem' }}>
            {pendingTransfers.map((t) => {
              const isAcknowledging = acknowledgingTransferId === (t.transferId || t._id);

              return (
                <div
                  key={t._id || t.transferId}
                  className="card"
                  style={{
                    padding: '1.25rem',
                    backgroundColor: 'rgba(249, 115, 22, 0.04)',
                    borderColor: 'rgba(249, 115, 22, 0.35)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Laptop size={18} color="#fb923c" />
                        <div>
                          <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                            {t.assetMake} {t.assetModel}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {t.assetCategory || 'Hardware'}
                          </div>
                        </div>
                      </div>

                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          backgroundColor: 'rgba(249, 115, 22, 0.15)',
                          color: '#fb923c',
                          padding: '0.2rem 0.5rem',
                          borderRadius: 'var(--radius-xs)',
                        }}
                      >
                        {t.assetTag || 'AST-N/A'}
                      </span>
                    </div>

                    <div
                      style={{
                        padding: '0.75rem',
                        backgroundColor: 'var(--bg-surface-raised)',
                        border: '1px solid var(--border-default)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.78rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.35rem',
                        marginTop: '0.65rem',
                      }}
                    >
                      <div>
                        <span style={{ color: 'var(--text-faint)' }}>Transferred from: </span>
                        <strong style={{ color: 'var(--status-lost-text)' }}>{t.fromEmployeeName}</strong> ({t.fromDepartment})
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)' }}>Transfer ID: </span>
                        <span className="font-mono" style={{ color: 'var(--primary)' }}>{t.transferId}</span>
                      </div>
                      <div>
                        <span style={{ color: 'var(--text-faint)' }}>Reason: </span>
                        <span style={{ color: 'var(--text-secondary)' }}>{t.reason || 'Employee Transfer'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isAcknowledging}
                    onClick={() => handleAcknowledgeTransfer(t)}
                    className="btn btn-primary btn-sm"
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      backgroundColor: '#16a34a',
                      borderColor: '#16a34a',
                    }}
                  >
                    <CheckCircle2 size={16} />
                    {isAcknowledging ? 'Accepting...' : 'Accept Transfer & Confirm Custody'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Separate Tabs for HOD Users */}
      {isHodUser && (
        <div
          style={{
            display: 'inline-flex',
            gap: '0.35rem',
            padding: '0.28rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-default)',
            marginBottom: '1.25rem',
          }}
        >
          <button
            type="button"
            className={`btn btn-sm ${assetScopeTab === 'personal' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => {
              setAssetScopeTab('personal');
              setDeviceTypeFilter('All');
            }}
          >
            My Assets ({myAssets.length})
          </button>
          <button
            type="button"
            className={`btn btn-sm ${assetScopeTab === 'common' ? 'btn-primary' : 'btn-ghost'}`}
            style={{
              backgroundColor: assetScopeTab === 'common' ? '#7c3aed' : undefined,
              borderColor: assetScopeTab === 'common' ? '#7c3aed' : undefined,
            }}
            onClick={() => {
              setAssetScopeTab('common');
              setDeviceTypeFilter('All');
            }}
          >
            Department Common Assets ({commonAssets.length})
          </button>
        </div>
      )}

      {/* Section Title */}
      <div style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {assetScopeTab === 'common' && isHodUser
              ? `Department Common Assets (${hodDepartmentNames.join(', ')})`
              : 'My Active Workstation & Assigned Assets'}
          </h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {assetScopeTab === 'common' && isHodUser
              ? 'Shared department hardware assigned to your HOD slot. You can acknowledge receipt and report issues.'
              : 'Hardware issued by IT Administration for your daily operations.'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {assetScopeTab === 'common' && isHodUser && hodDepartmentNames.length > 1 && (
            <select
              value={commonDeptFilter}
              onChange={(e) => setCommonDeptFilter(e.target.value)}
              className="form-select"
              style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
              aria-label="Filter common assets by department"
            >
              <option value="All">All My Depts</option>
              {hodDepartmentNames.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          )}
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Device Type:</span>
          <select
            value={deviceTypeFilter}
            onChange={(e) => setDeviceTypeFilter(e.target.value)}
            className="form-select"
            style={{ padding: '0.28rem 1.8rem 0.28rem 0.65rem', fontSize: '0.78rem', width: 'auto' }}
            aria-label="Filter assigned assets by Device Type"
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

      {/* Assets Grid */}
      {loading ? (
        <LoadingSpinner message="Loading your assigned workstation" padding="3rem 1rem" />
      ) : filteredMyAssets.length === 0 ? (
        <div
          className="card"
          style={{
            padding: '3.5rem 1.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--bg-surface-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Boxes size={24} color="var(--text-faint)" />
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            {activeTabAssets.length === 0
              ? assetScopeTab === 'common' && isHodUser
                ? 'No Common Department Assets Assigned Yet'
                : 'No IT Hardware Currently Assigned'
              : 'No Matching Devices Found'}
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', maxWidth: '420px', margin: 0 }}>
            {activeTabAssets.length === 0
              ? assetScopeTab === 'common' && isHodUser
                ? 'Shared equipment assigned to your department HOD slot will appear here automatically.'
                : 'If you have been issued a Laptop, Desktop, or Peripherals that do not appear here, please contact the IT Administrator.'
              : 'Try selecting All Device Types to see all assigned hardware.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.25rem' }}>
          {filteredMyAssets.map((asset) => {
            const isAcknowledged = Boolean(asset.receiptAcknowledged);
            const cleanField = (val) => {
              const s = String(val || '').trim();
              return s && !['n/a', 'na', 'n\\a', 'none', 'nil', '-', '--', 'null'].includes(s.toLowerCase()) ? s : '';
            };
            const validIp = cleanField(asset.ipAddress || asset.managementIp || asset.specifications?.ipAddress);
            const validHostName = cleanField(asset.hostName || asset.specifications?.hostName || asset.specifications?.connectedHost);

            return (
              <div
                key={asset._id}
                className="card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: isAcknowledged ? '1px solid var(--border-default)' : '1px solid var(--status-pending-border)',
                }}
              >
                <div>
                  {/* Card Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--primary-light)',
                          color: 'var(--primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {asset.deviceType?.toLowerCase().includes('laptop') ? (
                          <Laptop size={18} />
                        ) : (
                          <Monitor size={18} />
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                          {asset.make} {asset.model}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-faint)' }}>{asset.deviceType}</div>
                      </div>
                    </div>

                    <span
                      className="font-mono"
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        backgroundColor: 'var(--primary-light)',
                        color: 'var(--primary)',
                        padding: '0.2rem 0.5rem',
                        borderRadius: 'var(--radius-xs)',
                      }}
                    >
                      {asset.assetNo || 'AST-N/A'}
                    </span>
                  </div>

                  {/* Specs List */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '0.6rem',
                      padding: '0.75rem',
                      backgroundColor: 'var(--bg-surface-raised)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.78rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div>
                      <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Serial Number</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {asset.sr || 'N/A'}
                      </span>
                    </div>

                    <div>
                      <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Assigned Date</span>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                        {asset.assignedDate ? new Date(asset.assignedDate).toLocaleDateString('en-GB') : 'Active'}
                      </span>
                    </div>

                    {isComputingDevice(asset.deviceType, asset) ? (
                      <>
                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Processor / RAM</span>
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {asset.processor || 'N/A'} {asset.ramSize || asset.ram ? `• ${asset.ramSize || asset.ram}` : ''}
                          </span>
                        </div>

                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Storage / OS</span>
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {asset.storage || asset.hdd || 'N/A'} {asset.osVersion ? `• ${asset.osVersion}` : ''}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Asset Type</span>
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {asset.deviceType || asset.category || 'Hardware'}
                          </span>
                        </div>

                        <div>
                          <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Condition / Specs</span>
                          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {asset.processor || asset.storage || asset.workingCondition || 'Good'}
                          </span>
                        </div>
                      </>
                    )}
                    {validHostName && (
                      <div style={{ gridColumn: validIp ? 'span 1' : 'span 2' }}>
                        <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>Host Name</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {validHostName}
                        </span>
                      </div>
                    )}
                    {validIp && (
                      <div style={{ gridColumn: validHostName ? 'span 1' : 'span 2' }}>
                        <span style={{ color: 'var(--text-faint)', display: 'block', fontSize: '0.7rem' }}>IP Address</span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--primary)' }}>
                          {validIp}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Bundled Accessories */}
                  {asset.accessories && (
                    <div style={{ marginBottom: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Attached Peripherals: </span>
                      {asset.accessories}
                    </div>
                  )}

                  {/* Acknowledgement Indicator */}
                  <div style={{ marginBottom: '1rem' }}>
                    {isAcknowledged ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--status-available-text)' }}>
                        <CheckCircle2 size={14} />
                        <span>Receipt confirmed on {asset.receiptAcknowledgedAt ? new Date(asset.receiptAcknowledgedAt).toLocaleDateString('en-GB') : 'file'}</span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: 'var(--status-pending-text)' }}>
                        <AlertTriangle size={14} />
                        <span>Pending your receipt acknowledgement</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                  {!isAcknowledged && (
                    <button
                      type="button"
                      disabled={acknowledgingAssetId === asset._id}
                      onClick={() => handleAcknowledge(asset)}
                      className="btn btn-primary btn-xs"
                      style={{ flex: 1 }}
                    >
                      <CheckCircle2 size={13} />
                      <span>{acknowledgingAssetId === asset._id ? 'Confirming...' : 'Confirm Receipt'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedAssetForIssue(asset)}
                    className="btn btn-outline btn-xs"
                    style={{ flex: 1 }}
                  >
                    <Wrench size={13} />
                    <span>Report Issue</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Report Issue Modal */}
      {selectedAssetForIssue && (
        <div className="modal-overlay" onClick={() => setSelectedAssetForIssue(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Wrench size={18} color="#fbbf24" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Report Issue / Request Service</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssetForIssue(null)}
                className="btn btn-ghost btn-icon btn-xs"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmitIssue}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ padding: '0.75rem', backgroundColor: 'var(--bg-surface-raised)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem' }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                    {selectedAssetForIssue.make} {selectedAssetForIssue.model} ({selectedAssetForIssue.assetNo})
                  </div>
                  <div style={{ color: 'var(--text-faint)', fontSize: '0.72rem', marginTop: '0.15rem' }}>
                    Serial Number: {selectedAssetForIssue.sr}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Issue Category</label>
                  <select
                    className="form-select"
                    value={issueCategory}
                    onChange={(e) => setIssueCategory(e.target.value)}
                  >
                    <option value="Hardware Breakdown">Hardware Breakdown (Screen, Keyboard, Battery)</option>
                    <option value="Performance / Slow System">Performance / Slow System / Freezing</option>
                    <option value="Operating System / Software">Operating System / Software Crash</option>
                    <option value="Network / Wi-Fi / IP">Network / Wi-Fi / VPN Connection</option>
                    <option value="Accessories / Peripheral">Accessories / Charger / Mouse Issue</option>
                    <option value="Other">Other Maintenance Requirement</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Describe the Trouble / Symptoms <span style={{ color: '#f87171' }}>*</span></label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Please explain what is happening, error messages, or damaged parts..."
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={() => setSelectedAssetForIssue(null)}
                  className="btn btn-outline btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingIssue}
                  className="btn btn-primary btn-sm"
                >
                  <Send size={13} />
                  <span>{submittingIssue ? 'Submitting...' : 'Submit to IT Desk'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
