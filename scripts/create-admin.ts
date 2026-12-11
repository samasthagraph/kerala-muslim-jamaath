import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {PrismaClient} from '../src/generated/prisma/client';
import {createMysqlAdapter} from '../src/lib/mysql-adapter';

const adminUsername=process.env.CMS_BOOTSTRAP_ADMIN_USERNAME;
const adminPassword=process.env.CMS_BOOTSTRAP_ADMIN_PASSWORD;
const adminName=process.env.CMS_BOOTSTRAP_ADMIN_NAME||adminUsername;
const databaseUrl=process.env.DATABASE_URL;
if(!adminUsername||!adminPassword||!adminName||!databaseUrl){
  throw new Error('Set CMS_BOOTSTRAP_ADMIN_USERNAME, CMS_BOOTSTRAP_ADMIN_PASSWORD, and DATABASE_URL in the ignored .env file. CMS_BOOTSTRAP_ADMIN_NAME is optional.');
}
if(!/^[a-zA-Z0-9._-]{3,32}$/.test(adminUsername))throw new Error('Username must contain 3–32 letters, numbers, dots, underscores, or hyphens.');
if(adminPassword.length<11)throw new Error('Bootstrap password must be at least 11 characters.');
const prisma=new PrismaClient({adapter:createMysqlAdapter(databaseUrl)});
async function main(){
  const username=adminUsername!.toLowerCase();
  if(await prisma.user.findUnique({where:{username}}))throw new Error('An account with that username already exists; use the account recovery process instead.');
  const passwordHash=await new Promise<string>((resolve,reject)=>bcrypt.hash(adminPassword!,12,(error,hash)=>{if(error)return reject(error);if(!hash)return reject(new Error('Password hashing failed.'));resolve(hash)}));
  await prisma.user.create({data:{username,name:adminName!,passwordHash,role:'SUPER_ADMIN'}});
  console.log(`Created the initial Super Admin account for ${username}. Remove bootstrap variables from .env after this command.`);
}
main().finally(()=>prisma.$disconnect());
