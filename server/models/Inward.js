import { createPrismaModel } from '../lib/prismaModel.js';

export const Inward = createPrismaModel({
  modelName: 'Inward',
  delegateName: 'inward',
  defaults: {
    invoiceNumber: '',
    purchaseOrderNumber: '',
    poNumber: '',
    receivedAt: 'Vitromed',
    category: 'Computers & Laptops',
    deviceType: 'Laptop',
    quantity: 1,
    manufacturer: '',
    model: '',
    specifications: {},
    accessories: {
      monitor: { received: false, description: '' },
      keyboard: { received: false, description: '' },
      mouse: { received: false, description: '' },
      powerAdapter: { received: false, description: '' },
      cables: { received: false, description: '' },
      other: { received: false, description: '' },
    },
    attachments: [],
    documents: [],
    notes: '',
    remarks: '',
    status: 'Received',
    verificationDetails: {},
    createdAssets: [],
    items: [],
    createdBy: 'IT Admin',
  },
  populateMap: {
    createdAssets: { delegateName: 'asset', isArray: true },
  },
});

export default Inward;
