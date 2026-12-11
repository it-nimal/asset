import crypto from 'crypto';
import { createPrismaModel } from '../lib/prismaModel.js';

export const AuditLog = createPrismaModel({
  modelName: 'AuditLog',
  delegateName: 'auditLog',
  defaults: {
    userRole: 'Admin',
    ipAddress: '127.0.0.1',
    status: 'SUCCESS',
    changedFields: [],
  },
  preSave: async (doc) => {
    if (!doc.auditId) {
      const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
      doc.auditId = `AUD-${Date.now()}-${randomHex}`;
    }

    if (!doc.userRole && doc.role) doc.userRole = doc.role;
    if (!doc.role && doc.userRole) doc.role = doc.userRole;

    if (!doc.user && doc.username) doc.user = doc.username;
    if (!doc.username) doc.username = doc.user || 'System';
    if (!doc.user) doc.user = doc.username;

    if (!doc.userFullName && doc.username) doc.userFullName = doc.username;

    if (!doc.description && doc.details) doc.description = doc.details;
    if (!doc.details && doc.description) doc.details = doc.description;

    if (!doc.recordIdentifier && doc.assetTag) doc.recordIdentifier = doc.assetTag;
    if (!doc.assetTag && doc.recordIdentifier) doc.assetTag = doc.recordIdentifier;

    if (!doc.timestamp) doc.timestamp = new Date();
  },
});

export default AuditLog;
