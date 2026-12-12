import {NextResponse} from 'next/server';
import {z} from 'zod';
import {auth} from '@/auth';
import {prisma} from '@/lib/prisma';
import {homepageSections} from '@/lib/homepage-sections';

export const runtime='nodejs';
const input=z.array(z.object({key:z.string(),titleEn:z.string().min(1).max(160),titleMl:z.string().max(160).nullable(),enabled:z.boolean(),displayOrder:z.number().int().min(0).max(1000)})).max(30);
export async function GET(){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  await prisma.$transaction(async tx=>{for(const[displayOrder,section]of homepageSections.entries())await tx.homepageSection.upsert({where:{key:section.key},update:{},create:{key:section.key,titleEn:section.titleEn,titleMl:section.titleMl,enabled:true,displayOrder}})});
  const rows=await prisma.homepageSection.findMany({orderBy:{displayOrder:'asc'}});
  const byKey=new Map(rows.map(row=>[row.key,row]));
  return NextResponse.json(homepageSections.map((definition,index)=>{const row=byKey.get(definition.key);return{key:definition.key,type:definition.type,titleEn:row?.titleEn??definition.titleEn,titleMl:row?.titleMl??definition.titleMl,enabled:row?.enabled??true,displayOrder:row?.displayOrder??index}}));
}
export async function PUT(request:Request){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!['SUPER_ADMIN','CONTENT_ADMIN'].includes(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  const parsed=input.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid homepage section settings.'},{status:400});
  const allowed=new Set(homepageSections.map(section=>section.key));if(parsed.data.some(row=>!allowed.has(row.key as typeof homepageSections[number]['key'])))return NextResponse.json({error:'Unknown homepage section.'},{status:400});
  await prisma.$transaction(async tx=>{for(const row of parsed.data)await tx.homepageSection.upsert({where:{key:row.key},update:{titleEn:row.titleEn,titleMl:row.titleMl,enabled:row.enabled,displayOrder:row.displayOrder},create:{key:row.key,titleEn:row.titleEn,titleMl:row.titleMl,enabled:row.enabled,displayOrder:row.displayOrder}});await tx.auditLog.create({data:{actorId:session.user.id,action:'HOMEPAGE_SECTIONS_UPDATE',entityType:'HomepageSection',details:{count:parsed.data.length}}})});
  return NextResponse.json({ok:true});
}
