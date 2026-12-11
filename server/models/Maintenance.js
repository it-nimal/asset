import { createPrismaModel } from '../lib/prismaModel.js';

export const Maintenance = createPrismaModel({
  modelName: 'Maintenance',
  delegateName: 'maintenance',
  defaults: {
    reportedBy: 'IT Staff',
    issueCategory: 'Hardware',
    priority: 'Medium',
    status: 'Reported',
    diagnosis: '',
    rootCause: '',
    recommendedAction: '',
    diagnosedBy: '',
    repairType: '',
    isOutsideRepair: false,
    poNumber: '',
    vendor: '',
    serviceVendor: '',
    warrantyStatus: '',
    partsReplaced: '',
    serviceNotes: '',
    repairCost: 0,
    cost: 0,
    qcResult: '',
    qcNotes: '',
    qcBy: '',
    finalDisposition: '',
    attachments: [],
    technician: 'IT Support',
    resolution: '',
    history: [],
    createdBy: 'IT Admin',
    updatedBy: 'IT Admin',
  },
  populateMap: {
    assetId: { delegateName: 'asset', isArray: false },
  },
});

export default Maintenance;
