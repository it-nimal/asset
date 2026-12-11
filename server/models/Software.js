import { createPrismaModel } from '../lib/prismaModel.js';

export const Software = createPrismaModel({
  modelName: 'Software',
  delegateName: 'software',
  defaults: {
    version: '1.0',
    vendor: 'Microsoft',
    licenseType: 'Subscription / Cloud',
    licenseCount: 10,
    usedLicenses: 0,
    cost: 0,
  },
});

export default Software;
