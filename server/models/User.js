import bcrypt from 'bcryptjs';
import { createPrismaModel } from '../lib/prismaModel.js';

export const User = createPrismaModel({
  modelName: 'User',
  delegateName: 'user',
  defaults: {
    role: 'User',
    department: 'IT',
    active: true,
    loginCount: 0,
    permissions: {},
  },
  preSave: async (doc) => {
    if (doc.email) {
      doc.email = String(doc.email).toLowerCase().trim();
    }
    if (!doc.username && doc.email) {
      doc.username = doc.email.split('@')[0].toLowerCase().trim();
    } else if (doc.username) {
      doc.username = String(doc.username).toLowerCase().trim();
    }

    if (doc.isModified('password') && doc.password) {
      if (!doc.password.startsWith('$2a$') && !doc.password.startsWith('$2b$')) {
        const salt = await bcrypt.genSalt(10);
        doc.password = await bcrypt.hash(doc.password, salt);
      }
    }
  },
  methods: {
    async comparePassword(candidatePassword) {
      if (!candidatePassword || !this.password) return false;
      const isBcrypt = this.password.startsWith('$2a$') || this.password.startsWith('$2b$');
      if (isBcrypt) {
        return await bcrypt.compare(candidatePassword, this.password);
      }
      // Fallback for legacy unhashed accounts: upgrade transparently to bcrypt
      const isMatch = this.password === candidatePassword;
      if (isMatch) {
        this.password = candidatePassword;
        await this.save();
      }
      return isMatch;
    },
    getCanonicalRole() {
      const r = (this.role || '').trim();
      if (r === 'Super Admin') return 'Super Admin';
      if (r === 'Admin' || r === 'IT Admin') return 'Admin';
      return 'User';
    },
  },
});

export default User;
