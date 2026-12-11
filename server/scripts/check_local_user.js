import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB, prisma } from '../config/db.js';

async function checkUser() {
  await connectDB();
  const users = await prisma.user.findMany();
  for (const u of users) {
    console.log('User:', u.email, u.username, u.role);
    console.log('  is admin123:', await bcrypt.compare('admin123', u.password));
    console.log('  is Admin@123:', await bcrypt.compare('Admin@123', u.password));
    console.log('  is Password@321:', await bcrypt.compare('Password@321', u.password));
  }
  await disconnectDB();
}

checkUser();
