import { createPrismaModel } from '../lib/prismaModel.js';

export const Vendor = createPrismaModel({
  modelName: 'Vendor',
  delegateName: 'vendor',
  defaults: {
    category: 'Hardware & IT Equipment',
  },
});

export default Vendor;
