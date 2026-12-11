import 'dotenv/config';
import {createMysqlAdapter} from '../src/lib/mysql-adapter';
import {PrismaClient} from '../src/generated/prisma/client';
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL must be set before seeding.');
const adapter=createMysqlAdapter(process.env.DATABASE_URL);
const prisma=new PrismaClient({adapter});
const districts=['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
async function main(){for(const nameEn of districts){const slug=nameEn.toLowerCase().replaceAll(' ','-');await prisma.district.upsert({where:{slug},update:{},create:{slug,nameEn,approved:false}})}console.log('Seeded 14 Kerala district directory placeholders (not publicly approved).')}
main().finally(()=>prisma.$disconnect());
