import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';

export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(request:Request){
  const params=new URL(request.url).searchParams;
  const route=(params.get('route')??'/').trim().replace(/^\/+|\/+$/g,'');
  const includeChildren=params.get('includeChildren')==='true';
  const all=params.get('all')==='true';
  const kind=params.get('kind');
  const normalized=route.replace(/^(en|ml)(?=\/|$)/,'');
  const now=new Date();
  const records=await prisma.contentRecord.findMany({where:{status:'PUBLISHED',visibility:'PUBLIC',OR:[{publishAt:null},{publishAt:{lte:now}}],...(kind?{kind}:{})},orderBy:[{displayOrder:'asc'},{publishedAt:'desc'}],take:100});
  const entries=records.filter(record=>{
    const payload=record.payload;
    if(!payload||typeof payload!=='object'||Array.isArray(payload)||!('route' in payload)||typeof payload.route!=='string')return false;
    const savedRoute=payload.route.replace(/\/$/,'')||'/';
    const pageRoute=`/${normalized}`.replace(/\/$/,'')||'/';
    return all||savedRoute===pageRoute||(includeChildren&&(pageRoute==='/'||savedRoute.startsWith(`${pageRoute}/`)));
  }).map(record=>{const payload=record.payload&&typeof record.payload==='object'&&!Array.isArray(record.payload)?record.payload as Record<string,unknown>:{};return{id:record.id,type:record.kind,route:typeof payload.route==='string'?payload.route:'/',status:'Published',updated:record.updatedAt.toISOString(),titleEn:record.titleEn,titleMl:record.titleMl??'',summaryEn:record.summaryEn??'',summaryMl:record.summaryMl??'',bodyEn:record.bodyEn??'',bodyMl:record.bodyMl??'',imageUrl:typeof payload.imageUrl==='string'?payload.imageUrl:'',ctaLabelEn:typeof payload.ctaLabelEn==='string'?payload.ctaLabelEn:'',ctaLabelMl:typeof payload.ctaLabelMl==='string'?payload.ctaLabelMl:'',ctaUrl:typeof payload.ctaUrl==='string'?payload.ctaUrl:'',displayOrder:record.displayOrder,isDemo:payload.demo===true}});
  return NextResponse.json(entries,{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});
}
