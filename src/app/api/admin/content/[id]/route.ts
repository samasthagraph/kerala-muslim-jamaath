import {NextResponse} from 'next/server';
import {z} from 'zod';
import {auth} from '@/auth';
import {prisma} from '@/lib/prisma';
import {canEditContent,canPublish} from '@/lib/cms-access';

export const runtime='nodejs';
const inputSchema=z.object({type:z.string().min(1).max(80),route:z.string().min(1).max(240),titleEn:z.string().min(1).max(240),titleMl:z.string().max(240).optional(),summaryEn:z.string().max(3000).optional(),summaryMl:z.string().max(3000).optional(),bodyEn:z.string().max(20000).optional(),bodyMl:z.string().max(20000).optional(),imageUrl:z.string().max(2000).optional(),ctaLabelEn:z.string().max(120).optional(),ctaLabelMl:z.string().max(120).optional(),ctaUrl:z.string().max(240).optional(),status:z.enum(['Draft','In review','Approved','Scheduled','Published','Archived']),displayOrder:z.number().int().min(0).max(100000).optional()});
const statusToDb={'Draft':'DRAFT','In review':'IN_REVIEW','Approved':'APPROVED','Scheduled':'SCHEDULED','Published':'PUBLISHED','Archived':'ARCHIVED'} as const;
const routePath=(value:string)=>{const path=value.trim().replace(/^\/+|\/+$/g,'').replace(/^(en|ml)(?=\/|$)/,'');return path?`/${path}`:'/'};
export async function PUT(request:Request,{params}:{params:Promise<{id:string}>}){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!canEditContent(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  const parsed=inputSchema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid content fields.'},{status:400});
  const {id}=await params,input=parsed.data;if(input.status==='Published'&&!canPublish(session.user.role))return NextResponse.json({error:'Only a Super Admin can publish content.'},{status:403});if(input.status==='Approved'&&session.user.role!=='SUPER_ADMIN')return NextResponse.json({error:'Approval must be recorded by a Reviewer.'},{status:403});
  const route=routePath(input.route),kind=input.type.trim(),slugEn=route==='/'?'home':route.slice(1);
  try{
    const record=await prisma.$transaction(async tx=>{
      const existing=await tx.contentRecord.findUnique({where:{id}});if(!existing)throw new Error('NOT_FOUND');
      const isDemo=existing.payload&&typeof existing.payload==='object'&&!Array.isArray(existing.payload)&&(existing.payload as Record<string,unknown>).demo===true;
      if(input.status==='Published'&&isDemo&&input.titleEn.toLowerCase().includes('[demo]'))throw new Error('DEMO_NEEDS_EDIT');
      const updated=await tx.contentRecord.update({where:{id},data:{kind,slugEn,titleEn:input.titleEn.trim(),titleMl:input.titleMl?.trim()||null,summaryEn:input.summaryEn?.trim()||null,summaryMl:input.summaryMl?.trim()||null,bodyEn:input.bodyEn?.trim()||null,bodyMl:input.bodyMl?.trim()||null,status:statusToDb[input.status],visibility:input.status==='Published'?'PUBLIC':'PRIVATE',displayOrder:input.displayOrder??existing.displayOrder,publishedAt:input.status==='Published'?(existing.publishedAt??new Date()):null,payload:{route,imageUrl:input.imageUrl??'',ctaLabelEn:input.ctaLabelEn??'',ctaLabelMl:input.ctaLabelMl??'',ctaUrl:input.ctaUrl??''}}});
      await tx.auditLog.create({data:{actorId:session.user.id,action:'CONTENT_UPDATE',entityType:'ContentRecord',entityId:id,details:{route,kind}}});return updated;
    });
    return NextResponse.json({id:record.id,type:record.kind,route,status:record.status,titleEn:record.titleEn});
  }catch(error){const message=error instanceof Error?error.message:'';if(message==='NOT_FOUND')return NextResponse.json({error:'Content not found.'},{status:404});if(message==='DEMO_NEEDS_EDIT')return NextResponse.json({error:'Replace the demo title and edit the content before publishing.'},{status:409});return NextResponse.json({error:'Could not update this item. Check for a duplicate route.'},{status:409});}
}
export async function DELETE(_request:Request,{params}:{params:Promise<{id:string}>}){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!canEditContent(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  const {id}=await params;
  try{await prisma.$transaction(async tx=>{
    const record=await tx.contentRecord.findUnique({where:{id},select:{id:true,kind:true,slugEn:true,payload:true}});
    if(!record)throw new Error('NOT_FOUND');
    const payload=record.payload&&typeof record.payload==='object'&&!Array.isArray(record.payload)?record.payload as Record<string,unknown>:{};
    const isDemo=payload.demo===true;
    await tx.contentRecord.delete({where:{id}});
    await tx.auditLog.create({data:{actorId:session.user.id,action:'CONTENT_DELETE',entityType:isDemo?'DemoContentSeed':'ContentRecord',entityId:isDemo?`${record.kind}:${record.slugEn}`:id,details:{kind:record.kind,slugEn:record.slugEn,demo:isDemo}}});
  });return NextResponse.json({ok:true});}
  catch(error){if(error instanceof Error&&error.message==='NOT_FOUND')return NextResponse.json({error:'Content not found.'},{status:404});return NextResponse.json({error:'Could not remove this item.'},{status:500});}
}
