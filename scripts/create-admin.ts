import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {PrismaClient} from '../src/generated/prisma/client';
import {createMysqlAdapter} from '../src/lib/mysql-adapter';

const adminEmail=process.env.CMS_BOOTSTRAP_ADMIN_EMAIL;
const adminPassword=process.env.CMS_BOOTSTRAP_ADMIN_PASSWORD;
const adminName=process.env.CMS_BOOTSTRAP_ADMIN_NAME;
const databaseUrl=process.env.DATABASE_URL;
if(!adminEmail||!adminPassword||!adminName||!databaseUrl){
  throw new Error('Set CMS_BOOTSTRAP_ADMIN_EMAIL, CMS_BOOTSTRAP_ADMIN_PASSWORD, CMS_BOOTSTRAP_ADMIN_NAME, and DATABASE_URL in the ignored .env file.');
}
if(adminPassword.length<14)throw new Error('Bootstrap password must be at least 14 characters.');
const prisma=new PrismaClient({adapter:createMysqlAdapter(databaseUrl)});
async function main(){
  const email=adminEmail!.toLowerCase();
  if(await prisma.user.findUnique({where:{email}}))throw new Error('An account with that email already exists; use the account recovery process instead.');
  const passwordHash=await new Promise<string>((resolve,reject)=>bcrypt.hash(adminPassword!,12,(error,hash)=>{if(error)return reject(error);if(!hash)return reject(new Error('Password hashing failed.'));resolve(hash)}));
  await prisma.user.create({data:{email,name:adminName!,passwordHash,role:'SUPER_ADMIN'}});
  console.log(`Created the initial Super Admin account for ${email}. Remove bootstrap variables from .env after this command.`);
}
main().finally(()=>prisma.$disconnect());
