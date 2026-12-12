/**
 * Centralized Theme-Adaptive Status Constants across the application
 */

export const ASSET_STATUS = {
  AVAILABLE: 'Available',
  ASSIGNED: 'Assigned',
  MAINTENANCE: 'Under Maintenance',
  RESERVED: 'Reserved',
  LOST: 'Lost',
  STOLEN: 'Stolen',
  RETIRED: 'Retired',
  DISPOSED: 'Disposed',
};

export const MAINTENANCE_STATUS = {
  REPORTED: 'Reported',
  UNDER_DIAGNOSIS: 'Under Diagnosis',
  IN_REPAIR: 'In Repair',
  AWAITING_PARTS: 'Awaiting Parts',
  AWAITING_VENDOR: 'Awaiting Vendor',
  QC_TESTING: 'QC Testing',
  QC_FAILED: 'QC Failed',
  READY: 'Ready',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
};

export const TRANSFER_STATUS = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  HANDOVER_IN_PROGRESS: 'Handover in Progress',
  ACKNOWLEDGEMENT_PENDING: 'Acknowledgement Pending',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const INWARD_STATUS = {
  DRAFT: 'Draft',
  VERIFIED: 'Verified',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const EMPLOYEE_STATUS = {
  ACTIVE: 'Active',
  ON_LEAVE: 'On Leave',
  NOTICE_PERIOD: 'Notice Period',
  EXITED: 'Exited',
};

const AVAILABLE_TOKEN = {
  text: 'var(--status-available-text)',
  bg: 'var(--status-available-bg)',
  border: 'var(--status-available-border)',
  accent: 'var(--status-available-accent)',
};

const ASSIGNED_TOKEN = {
  text: 'var(--status-assigned-text)',
  bg: 'var(--status-assigned-bg)',
  border: 'var(--status-assigned-border)',
  accent: 'var(--status-assigned-accent)',
};

const PENDING_TOKEN = {
  text: 'var(--status-pending-text)',
  bg: 'var(--status-pending-bg)',
  border: 'var(--status-pending-border)',
  accent: 'var(--status-pending-accent)',
};

const MAINTENANCE_TOKEN = {
  text: 'var(--status-maintenance-text)',
  bg: 'var(--status-maintenance-bg)',
  border: 'var(--status-maintenance-border)',
  accent: 'var(--status-maintenance-accent)',
};

const DANGER_TOKEN = {
  text: 'var(--status-lost-text)',
  bg: 'var(--status-lost-bg)',
  border: 'var(--status-lost-border)',
  accent: 'var(--status-lost-accent)',
};

const RETIRED_TOKEN = {
  text: 'var(--status-retired-text)',
  bg: 'var(--status-retired-bg)',
  border: 'var(--status-retired-border)',
  accent: 'var(--status-maintenance-accent)',
};

export const STATUS_COLORS = {
  Available: AVAILABLE_TOKEN,
  Assigned: ASSIGNED_TOKEN,
  'In Stock': AVAILABLE_TOKEN,
  'Under Maintenance': MAINTENANCE_TOKEN,
  'Under QC': PENDING_TOKEN,
  'QC Testing': PENDING_TOKEN,
  'In Repair': MAINTENANCE_TOKEN,
  'Under Diagnosis': MAINTENANCE_TOKEN,
  'Awaiting Parts': PENDING_TOKEN,
  'Awaiting Vendor': PENDING_TOKEN,
  'QC Pass': AVAILABLE_TOKEN,
  'QC Fail': DANGER_TOKEN,
  Ready: AVAILABLE_TOKEN,
  Returned: AVAILABLE_TOKEN,
  Pending: PENDING_TOKEN,
  Approved: AVAILABLE_TOKEN,
  Completed: AVAILABLE_TOKEN,
  Verified: AVAILABLE_TOKEN,
  'Asset Created': AVAILABLE_TOKEN,
  'Verified & Created': AVAILABLE_TOKEN,
  'Handover in Progress': ASSIGNED_TOKEN,
  'Acknowledgement Pending': PENDING_TOKEN,
  Reserved: ASSIGNED_TOKEN,
  Lost: DANGER_TOKEN,
  Stolen: DANGER_TOKEN,
  Damaged: DANGER_TOKEN,
  Retired: RETIRED_TOKEN,
  Disposed: RETIRED_TOKEN,
  Cancelled: RETIRED_TOKEN,
  Rejected: DANGER_TOKEN,
};

export const getStatusStyle = (status) => {
  return STATUS_COLORS[status] || RETIRED_TOKEN;
};
