import { createPrismaModel } from '../lib/prismaModel.js';

export const Employee = createPrismaModel({
  modelName: 'Employee',
  delegateName: 'employee',
  defaults: {
    sapId: '',
    designation: 'Associate',
    plant: 'Vitromed',
    location: 'Vitromed',
    status: 'Active',
    allocatedAssetsCount: 0,
    isHodAccount: false,
  },
});

export default Employee;
