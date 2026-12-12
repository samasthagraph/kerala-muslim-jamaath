import {NextResponse} from 'next/server';
import {z} from 'zod';
import {auth} from '@/auth';
import {prisma} from '@/lib/prisma';
import {canEditContent,canPublish,canReview} from '@/lib/cms-access';
import {ensureDemoContent} from '@/lib/demo-content';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const statusInput=z.enum(['Draft','In review','Approved','Scheduled','Published','Archived']);
const contentInput=z.object({type:z.string().min(1).max(80),route:z.string().min(1).max(240),titleEn:z.string().min(1).max(240),titleMl:z.string().max(240).optional(),summaryEn:z.string().max(3000).optional(),summaryMl:z.string().max(3000).optional(),bodyEn:z.string().max(20000).optional(),bodyMl:z.string().max(20000).optional(),imageUrl:z.string().max(2000).optional(),ctaLabelEn:z.string().max(120).optional(),ctaLabelMl:z.string().max(120).optional(),ctaUrl:z.string().max(240).optional(),status:statusInput,displayOrder:z.number().int().min(0).max(100000).optional()});
const statusToDb={'Draft':'DRAFT','In review':'IN_REVIEW','Approved':'APPROVED','Scheduled':'SCHEDULED','Published':'PUBLISHED','Archived':'ARCHIVED'} as const;
const dbToStatus={DRAFT:'Draft',IN_REVIEW:'In review',APPROVED:'Approved',SCHEDULED:'Scheduled',PUBLISHED:'Published',ARCHIVED:'Archived'} as const;
const cleanRoute=(route:string)=>{const path=route.trim().replace(/^\/+|\/+$/g,'').replace(/^(en|ml)(?=\/|$)/,'');return path?`/${path}`:'/'};
const routePayload=(payload:unknown)=>payload&&typeof payload==='object'&&'route' in payload&&typeof payload.route==='string'?payload.route:'/';
function toEntry(record:{id:string;kind:string;slugEn:string;titleEn:string;titleMl:string|null;summaryEn:string|null;summaryMl:string|null;bodyEn:string|null;bodyMl:string|null;status:keyof typeof dbToStatus;updatedAt:Date;displayOrder:number;payload:unknown}){const payload=record.payload&&typeof record.payload==='object'&&!Array.isArray(record.payload)?record.payload as Record<string,unknown>:{};return{id:record.id,type:record.kind,route:routePayload(record.payload),status:dbToStatus[record.status],updated:record.updatedAt.toISOString(),titleEn:record.titleEn,titleMl:record.titleMl??'',summaryEn:record.summaryEn??'',summaryMl:record.summaryMl??'',bodyEn:record.bodyEn??'',bodyMl:record.bodyMl??'',imageUrl:typeof payload.imageUrl==='string'?payload.imageUrl:'',ctaLabelEn:typeof payload.ctaLabelEn==='string'?payload.ctaLabelEn:'',ctaLabelMl:typeof payload.ctaLabelMl==='string'?payload.ctaLabelMl:'',ctaUrl:typeof payload.ctaUrl==='string'?payload.ctaUrl:'',displayOrder:record.displayOrder,isDemo:payload.demo===true};}
export async function GET(){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(canEditContent(session.user.role))await prisma.$transaction(tx=>ensureDemoContent(tx,session.user.id));
  const records=await prisma.contentRecord.findMany({orderBy:[{displayOrder:'asc'},{updatedAt:'desc'}],take:250});
  return NextResponse.json(records.map(toEntry),{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request:Request){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!canEditContent(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  const parsed=contentInput.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid content fields.'},{status:400});
  const input=parsed.data;
  if(input.status==='Published'&&!canPublish(session.user.role))return NextResponse.json({error:'Only a Super Admin can publish content.'},{status:403});
  if(input.status==='Approved'&&session.user.role!=='SUPER_ADMIN')return NextResponse.json({error:'Only a Reviewer or Super Admin can approve content.'},{status:403});
  const route=cleanRoute(input.route), kind=input.type.trim(), slugEn=route==='/'?'home':route.slice(1);
  try{
    const record=await prisma.$transaction(async tx=>{
      const created=await tx.contentRecord.create({data:{kind,slugEn,titleEn:input.titleEn.trim(),titleMl:input.titleMl?.trim()||null,summaryEn:input.summaryEn?.trim()||null,summaryMl:input.summaryMl?.trim()||null,bodyEn:input.bodyEn?.trim()||null,bodyMl:input.bodyMl?.trim()||null,status:statusToDb[input.status],visibility:input.status==='Published'?'PUBLIC':'PRIVATE',displayOrder:input.displayOrder??0,publishedAt:input.status==='Published'?new Date():null,authorId:session.user.id,payload:{route,imageUrl:input.imageUrl??'',ctaLabelEn:input.ctaLabelEn??'',ctaLabelMl:input.ctaLabelMl??'',ctaUrl:input.ctaUrl??''}}});
      await tx.auditLog.create({data:{actorId:session.user.id,action:'CONTENT_CREATE',entityType:'ContentRecord',entityId:created.id,details:{route,kind}}});return created;
    });
    return NextResponse.json(toEntry(record),{status:201});
  }catch{return NextResponse.json({error:'Could not create this item. Check whether its route already exists for this content type.'},{status:409});}
}
export async function PATCH(request:Request){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const parsed=z.object({id:z.string().min(1),status:statusInput.optional(),displayOrder:z.number().int().min(0).max(100000).optional()}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success||(!parsed.data.status&&parsed.data.displayOrder===undefined))return NextResponse.json({error:'Invalid update.'},{status:400});
  const {id,status,displayOrder}=parsed.data;
  if(displayOrder!==undefined&&!canEditContent(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  if(status){
    if(status==='Published'&&!canPublish(session.user.role))return NextResponse.json({error:'Only a Super Admin can publish content.'},{status:403});
    if(status==='Approved'&&!canReview(session.user.role))return NextResponse.json({error:'Only a Reviewer or Super Admin can approve content.'},{status:403});
    if(!canEditContent(session.user.role)&&!(status==='Approved'&&canReview(session.user.role)))return NextResponse.json({error:'Forbidden'},{status:403});
  }
  try{
    const record=await prisma.$transaction(async tx=>{
      const existing=await tx.contentRecord.findUnique({where:{id}});if(!existing)throw new Error('NOT_FOUND');
      if(status==='Published'&&existing.payload&&typeof existing.payload==='object'&&!Array.isArray(existing.payload)&&(existing.payload as Record<string,unknown>).demo===true)throw new Error('DEMO_NEEDS_EDIT');
      const nextStatus=status?statusToDb[status]:existing.status;
      if(status==='Approved'&&existing.status!=='IN_REVIEW'&&session.user.role!=='SUPER_ADMIN')throw new Error('INVALID_TRANSITION');
      const updated=await tx.contentRecord.update({where:{id},data:{...(displayOrder!==undefined?{displayOrder}:{}),...(status?{status:nextStatus,visibility:nextStatus==='PUBLISHED'?'PUBLIC':'PRIVATE',publishedAt:nextStatus==='PUBLISHED'?(existing.publishedAt??new Date()):null}:{})}});
      await tx.auditLog.create({data:{actorId:session.user.id,action:status?'CONTENT_STATUS':'CONTENT_REORDER',entityType:'ContentRecord',entityId:id,details:{status:status??null,displayOrder:displayOrder??null}}});return updated;
    });
    return NextResponse.json(toEntry(record));
  }catch(error){const message=error instanceof Error?error.message:'';if(message==='NOT_FOUND')return NextResponse.json({error:'Content not found.'},{status:404});if(message==='INVALID_TRANSITION')return NextResponse.json({error:'Only items in review can be approved.'},{status:409});if(message==='DEMO_NEEDS_EDIT')return NextResponse.json({error:'Edit the demo text and save it before publishing.'},{status:409});return NextResponse.json({error:'Could not update this item.'},{status:500});}
}
