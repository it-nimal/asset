import { createPrismaModel } from '../lib/prismaModel.js';

export const NetworkDevice = createPrismaModel({
  modelName: 'NetworkDevice',
  delegateName: 'networkDevice',
  defaults: {
    deviceType: 'Switch',
    vendor: 'Cisco',
    model: 'Catalyst 2960',
    firmwareVersion: 'v15.2',
    location: 'Vitromed HQ - Server Room',
    rack: 'Rack-01',
    uPosition: 'U12',
    status: 'Online',
  },
});

export default NetworkDevice;
