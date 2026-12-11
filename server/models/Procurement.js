import { createPrismaModel } from '../lib/prismaModel.js';

export const PurchaseOrder = createPrismaModel({
  modelName: 'PurchaseOrder',
  delegateName: 'purchaseOrder',
  defaults: {
    status: 'Ordered',
    totalAmount: 0,
    currency: 'INR',
    items: [],
  },
});

export const Invoice = createPrismaModel({
  modelName: 'Invoice',
  delegateName: 'invoice',
  defaults: {
    amount: 0,
    taxAmount: 0,
    paymentStatus: 'Paid',
  },
});
