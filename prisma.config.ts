import 'dotenv/config';
import {resolve} from 'node:path';
import {defineConfig} from 'prisma/config';

const databaseUrl=new URL(process.env.DATABASE_URL??'mysql://root:password@localhost:3306/KMJ-Website');
databaseUrl.searchParams.delete('ssl-mode');
if(process.env.DATABASE_CA_CERT_PATH){
  databaseUrl.searchParams.set('sslcert',resolve(process.env.DATABASE_CA_CERT_PATH));
  databaseUrl.searchParams.set('sslaccept','strict');
}

export default defineConfig({
  schema:'prisma/schema.prisma',
  migrations:{path:'prisma/migrations',seed:'tsx prisma/seed.ts'},
  datasource:{url:databaseUrl.toString()}
});
