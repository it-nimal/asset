import { createPrismaModel } from '../lib/prismaModel.js';

export const Transfer = createPrismaModel({
  modelName: 'Transfer',
  delegateName: 'transfer',
  defaults: {
    reason: 'Employee Transfer',
    destinationLocation: '',
    remarks: '',
    assetCondition: 'Good',
    accessoriesTransferred: true,
    accessoryNotes: '',
    status: 'Pending',
    approvedBy: '',
    handedOverBy: '',
    acknowledgedBy: '',
    acknowledgementNotes: '',
    cancelledBy: '',
    cancellationReason: '',
    history: [],
    createdBy: 'IT Admin',
    updatedBy: 'IT Admin',
  },
});

export default Transfer;
