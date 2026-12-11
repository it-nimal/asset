import { createPrismaModel } from '../lib/prismaModel.js';

export const Department = createPrismaModel({
  modelName: 'Department',
  delegateName: 'department',
  defaults: {
    manager: 'Head of Department',
    location: 'Vitromed',
  },
});

export default Department;
