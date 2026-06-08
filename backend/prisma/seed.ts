import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
  const password = await bcrypt.hash('password123', 10);
  const users = [
    ['Regular User','user@test.com',Role.USER],
    ['Manager User','manager@test.com',Role.MANAGER],
    ['IT User','it@test.com',Role.IT],
    ['Finance User','finance@test.com',Role.FINANCE],
    ['Admin User','admin@test.com',Role.ADMIN]
  ] as const;
  for (const [name,email,role] of users) {
    await prisma.user.upsert({ where:{email}, update:{}, create:{name,email,password,role} });
  }
}
main().then(()=>prisma.$disconnect()).catch(async e=>{console.error(e); await prisma.$disconnect(); process.exit(1);});
