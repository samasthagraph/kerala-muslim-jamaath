import {NextResponse} from 'next/server';
import {z} from 'zod';
import {auth} from '@/auth';
import {prisma} from '@/lib/prisma';
import {canEditContent,canReview} from '@/lib/cms-access';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const schema=z.object({id:z.string().min(1),addressEn:z.string().max(2000).optional(),addressMl:z.string().max(2000).optional(),telephone:z.string().max(80).optional(),email:z.union([z.email(),z.literal('')]).optional(),whatsapp:z.string().max(80).optional(),mapUrl:z.union([z.url(),z.literal('')]).optional(),approved:z.boolean().optional()});
export async function GET(){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const where=session.user.role==='DISTRICT_EDITOR'?{id:session.user.districtId??'__unassigned__'}:{};
  const rows=await prisma.district.findMany({where,orderBy:{slug:'asc'}});
  return NextResponse.json(rows,{headers:{'Cache-Control':'no-store'}});
}
export async function PUT(request:Request){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:'Invalid district fields.'},{status:400});
  const input=parsed.data;
  const mayEdit=canEditContent(session.user.role)||canReview(session.user.role)||(session.user.role==='DISTRICT_EDITOR'&&input.id===session.user.districtId);
  if(!mayEdit)return NextResponse.json({error:'Forbidden'},{status:403});
  if(input.approved!==undefined&&!canReview(session.user.role))return NextResponse.json({error:'Only a Reviewer or Super Admin can approve public details.'},{status:403});
  const existing=await prisma.district.findUnique({where:{id:input.id}});if(!existing)return NextResponse.json({error:'District not found.'},{status:404});
  const updated=await prisma.$transaction(async tx=>{
    const row=await tx.district.update({where:{id:input.id},data:{addressEn:input.addressEn?.trim()||null,addressMl:input.addressMl?.trim()||null,telephone:input.telephone?.trim()||null,email:input.email?.trim()||null,whatsapp:input.whatsapp?.trim()||null,mapUrl:input.mapUrl?.trim()||null,...(input.approved!==undefined?{approved:input.approved}:{approved:false})}});
    await tx.auditLog.create({data:{actorId:session.user.id,action:input.approved?'DISTRICT_APPROVAL':'DISTRICT_UPDATE',entityType:'District',entityId:row.id,details:{approved:row.approved}}});return row;
  });
  return NextResponse.json(updated);
}
