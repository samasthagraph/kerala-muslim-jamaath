import 'dotenv/config';
import {createMysqlAdapter} from '../src/lib/mysql-adapter';
import {PrismaClient} from '../src/generated/prisma/client';
import {homepageSections} from '../src/lib/homepage-sections';
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL must be set before seeding.');
const adapter=createMysqlAdapter(process.env.DATABASE_URL);
const prisma=new PrismaClient({adapter});
const districts=['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
async function main(){for(const nameEn of districts){const slug=nameEn.toLowerCase().replaceAll(' ','-');await prisma.district.upsert({where:{slug},update:{},create:{slug,nameEn,approved:false}})}for(const[displayOrder,section]of homepageSections.entries()){await prisma.homepageSection.upsert({where:{key:section.key},update:{},create:{key:section.key,titleEn:section.titleEn,titleMl:section.titleMl,enabled:true,displayOrder}})}console.log('Seeded 14 unapproved district placeholders and homepage section settings. No public content is created.')}
main().finally(()=>prisma.$disconnect());
