import {PrismaMariaDb} from '@prisma/adapter-mariadb';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

/** Build a MySQL adapter from a mysql:// URL while requiring TLS for hosted databases. */
export function createMysqlAdapter(connectionString:string){
  const url=new URL(connectionString);
  if(url.protocol!=='mysql:'&&url.protocol!=='mariadb:'){
    throw new Error('DATABASE_URL must use the mysql:// or mariadb:// protocol.');
  }
  const sslMode=url.searchParams.get('ssl-mode')?.toUpperCase();
  if(sslMode&&sslMode!=='REQUIRED'&&sslMode!=='VERIFY_CA'&&sslMode!=='VERIFY_IDENTITY'){
    throw new Error('DATABASE_URL uses an unsupported ssl-mode.');
  }
  const database=decodeURIComponent(url.pathname.replace(/^\//,''));
  if(!database)throw new Error('DATABASE_URL must include a database name.');
  // Vercel creates a separate adapter pool per serverless instance. Keep the
  // default small so bursts of functions do not exhaust a small hosted MySQL tier.
  const connectionLimit=Number(process.env.DB_CONNECTION_LIMIT??1);
  if(!Number.isInteger(connectionLimit)||connectionLimit<1||connectionLimit>10){
    throw new Error('DB_CONNECTION_LIMIT must be an integer between 1 and 10.');
  }
  const caPath=process.env.DATABASE_CA_CERT_PATH||join(process.cwd(),'certs','aiven-ca.pem');
  let ca:string|undefined;
  if(sslMode){try{ca=readFileSync(caPath,'utf8')}catch{throw new Error(`Could not read the database CA certificate at ${caPath}. Set DATABASE_CA_CERT_PATH to a deployed certificate file.`)}}
  return new PrismaMariaDb({
    host:url.hostname,
    port:Number(url.port||3306),
    user:decodeURIComponent(url.username),
    password:decodeURIComponent(url.password),
    database,
    ssl:sslMode?{ca,rejectUnauthorized:true}:undefined,
    connectionLimit,
    connectTimeout:10_000,
  });
}
