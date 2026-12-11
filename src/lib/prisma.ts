import {createMysqlAdapter} from '@/lib/mysql-adapter';
import {PrismaClient} from '@/generated/prisma/client';

const globalForPrisma=globalThis as unknown as {prisma?:PrismaClient};
function createPrismaClient(){
  const connectionString=process.env.DATABASE_URL;
  if(!connectionString)throw new Error('DATABASE_URL must be set before database access.');
  return new PrismaClient({adapter:createMysqlAdapter(connectionString)});
}
export const prisma=globalForPrisma.prisma??createPrismaClient();
if(process.env.NODE_ENV!=='production')globalForPrisma.prisma=prisma;
