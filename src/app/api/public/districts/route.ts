import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(){
  const rows=await prisma.district.findMany({where:{approved:true},select:{slug:true,nameEn:true,nameMl:true,addressEn:true,addressMl:true,telephone:true,email:true,whatsapp:true,mapUrl:true},orderBy:{slug:'asc'}});
  return NextResponse.json(rows,{headers:{'Cache-Control':'public, s-maxage=300, stale-while-revalidate=900'}});
}
