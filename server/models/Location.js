import { createPrismaModel } from '../lib/prismaModel.js';

export const Location = createPrismaModel({
  modelName: 'Location',
  delegateName: 'location',
  defaults: {
    building: 'Tower A',
    floor: '1st Floor',
    room: 'Room 101',
  },
});

export default Location;
