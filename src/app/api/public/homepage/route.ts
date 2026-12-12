import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {homepageSections} from '@/lib/homepage-sections';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(){
  const configured=await prisma.homepageSection.findMany({where:{enabled:true},orderBy:{displayOrder:'asc'}});
  const allowed=new Map(homepageSections.map(item=>[item.key,item]));
  const sections=(configured.length?configured:homepageSections.map((section,displayOrder)=>({...section,enabled:true,displayOrder}))).flatMap(section=>{
    const definition=allowed.get(section.key as typeof homepageSections[number]['key']);
    if(!definition)return [];
    return [{key:section.key,titleEn:section.titleEn,titleMl:section.titleMl,displayOrder:section.displayOrder,type:definition.type}];
  });
  const kinds=[...new Set(sections.map(section=>section.type))];
  const records=kinds.length?await prisma.contentRecord.findMany({where:{kind:{in:kinds},status:'PUBLISHED',visibility:'PUBLIC',OR:[{publishAt:null},{publishAt:{lte:new Date()}}]},orderBy:[{displayOrder:'asc'},{publishedAt:'desc'}],take:200}):[];
  const content=records.map(record=>{const payload=record.payload&&typeof record.payload==='object'&&!Array.isArray(record.payload)?record.payload as Record<string,unknown>:{};return{id:record.id,type:record.kind,route:typeof payload.route==='string'?payload.route:'/',titleEn:record.titleEn,titleMl:record.titleMl,summaryEn:record.summaryEn,summaryMl:record.summaryMl,imageUrl:typeof payload.imageUrl==='string'?payload.imageUrl:'',ctaLabelEn:typeof payload.ctaLabelEn==='string'?payload.ctaLabelEn:'',ctaLabelMl:typeof payload.ctaLabelMl==='string'?payload.ctaLabelMl:'',ctaUrl:typeof payload.ctaUrl==='string'?payload.ctaUrl:'',displayOrder:record.displayOrder,isDemo:payload.demo===true};});
  return NextResponse.json({sections,content},{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});
}
