import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:Request){
  const route=(new URL(request.url).searchParams.get('route')??'/').trim().replace(/^\/+|\/+$/g,'');
  const normalized=route.replace(/^(en|ml)(?=\/|$)/,'');
  const records=await prisma.contentRecord.findMany({where:{status:'PUBLISHED',visibility:'PUBLIC'},orderBy:{displayOrder:'asc'},take:100});
  const entries=records.filter(record=>{
    const payload=record.payload;
    return payload&&typeof payload==='object'&&!Array.isArray(payload)&&'route' in payload&&payload.route===`/${normalized}`;
  }).map(record=>({id:record.id,route:`/${normalized}`,titleEn:record.titleEn,titleMl:record.titleMl,summaryEn:record.summaryEn,summaryMl:record.summaryMl}));
  return NextResponse.json(entries,{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});
}
