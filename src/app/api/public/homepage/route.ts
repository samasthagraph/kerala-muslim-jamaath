import {NextResponse} from 'next/server';
import {prisma} from '@/lib/prisma';
import {homepageSections} from '@/lib/homepage-sections';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(){
  const configured=await prisma.homepageSection.findMany({orderBy:{displayOrder:'asc'}});
  const allowed=new Map(homepageSections.map(item=>[item.key,item]));
  const enabledByKey=new Map(configured.map(section=>[section.key,section]));
  // Keep newly added sections visible by default when older installations have only
  // a partial HomepageSection table; explicit disabled settings remain respected.
  const sections=homepageSections.flatMap((definition,defaultOrder)=>{
    const saved=enabledByKey.get(definition.key);
    if(saved?.enabled===false)return [];
    return [{key:definition.key,titleEn:saved?.titleEn??definition.titleEn,titleMl:saved?.titleMl??definition.titleMl,displayOrder:saved?.displayOrder??defaultOrder,type:allowed.get(definition.key)?.type??definition.type}];
  }).sort((a,b)=>a.displayOrder-b.displayOrder);
  const kinds=[...new Set(sections.map(section=>section.type))];
  const records=kinds.length?await prisma.contentRecord.findMany({where:{kind:{in:kinds},status:'PUBLISHED',visibility:'PUBLIC',OR:[{publishAt:null},{publishAt:{lte:new Date()}}]},orderBy:[{displayOrder:'asc'},{publishedAt:'desc'}],take:200}):[];
  const content=records.map(record=>{const payload=record.payload&&typeof record.payload==='object'&&!Array.isArray(record.payload)?record.payload as Record<string,unknown>:{};return{id:record.id,type:record.kind,route:typeof payload.route==='string'?payload.route:'/',titleEn:record.titleEn,titleMl:record.titleMl,summaryEn:record.summaryEn,summaryMl:record.summaryMl,imageUrl:typeof payload.imageUrl==='string'?payload.imageUrl:'',ctaLabelEn:typeof payload.ctaLabelEn==='string'?payload.ctaLabelEn:'',ctaLabelMl:typeof payload.ctaLabelMl==='string'?payload.ctaLabelMl:'',ctaUrl:typeof payload.ctaUrl==='string'?payload.ctaUrl:'',displayOrder:record.displayOrder,isDemo:payload.demo===true};});
  return NextResponse.json({sections,content},{headers:{'Cache-Control':'public, s-maxage=60, stale-while-revalidate=300'}});
}
