import { createPrismaModel } from '../lib/prismaModel.js';

export const MasterSetting = createPrismaModel({
  modelName: 'MasterSetting',
  delegateName: 'masterSetting',
  defaults: {
    categories: [],
    plants: [],
    departments: [],
    locations: [],
    vendors: [],
    statuses: [],
    roles: [],
  },
});

export default MasterSetting;
