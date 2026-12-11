import { createPrismaModel } from '../lib/prismaModel.js';

export const Notification = createPrismaModel({
  modelName: 'Notification',
  delegateName: 'notification',
  defaults: {
    type: 'alert',
    read: false,
  },
});

export default Notification;
