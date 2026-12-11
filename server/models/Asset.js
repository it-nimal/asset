import { createPrismaModel } from '../lib/prismaModel.js';

export const Asset = createPrismaModel({
  modelName: 'Asset',
  delegateName: 'asset',
  supportsExtraFields: true,
  defaults: {
    plant: 'Vitromed',
    userStatus: 'Active',
    userName: 'Unassigned',
    department: 'IT',
    floorCabin: 'Main Floor',
    deviceType: 'Laptop',
    pcGroup: 'Workgroup',
    warrantyDetails: '3 Years On-Site',
    category: 'computing',
    specifications: {},
    peripheralsList: [],
    status: 'Available',
    workingCondition: 'Good',
    receiptAcknowledged: false,
    acknowledgementNotes: '',
    purchasePrice: 0,
    currentValue: 0,
    lastMaintenanceCost: 0,
    lastMaintenanceIsOutside: false,
    lastMaintenancePoNumber: '',
    history: [],
  },
});

export default Asset;

// Re-export all domain models for 100% backward compatibility
export { User } from './User.js';
export { Department } from './Department.js';
export { Location } from './Location.js';
export { Employee } from './Employee.js';
export { Vendor } from './Vendor.js';
export { Software } from './Software.js';
export { NetworkDevice } from './NetworkDevice.js';
export { Maintenance } from './Maintenance.js';
export { AuditLog } from './AuditLog.js';
export { Notification } from './Notification.js';
export { PurchaseOrder, Invoice } from './Procurement.js';
export { MasterSetting } from './MasterSetting.js';
export { Inward } from './Inward.js';
export { Transfer } from './Transfer.js';
