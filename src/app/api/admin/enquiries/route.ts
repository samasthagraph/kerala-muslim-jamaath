import {NextResponse} from 'next/server';
import {z} from 'zod';
import {auth} from '@/auth';
import {prisma} from '@/lib/prisma';
import {canEditContent} from '@/lib/cms-access';

export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!canEditContent(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  const rows=await prisma.contactEnquiry.findMany({orderBy:{createdAt:'desc'},take:200});
  return NextResponse.json(rows,{headers:{'Cache-Control':'no-store'}});
}
export async function PATCH(request:Request){
  const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!canEditContent(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});
  const parsed=z.object({id:z.string().min(1),status:z.enum(['NEW','IN_PROGRESS','RESOLVED','SPAM'])}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Invalid enquiry status.'},{status:400});
  const result=await prisma.contactEnquiry.updateMany({where:{id:parsed.data.id},data:{status:parsed.data.status}});
  if(!result.count)return NextResponse.json({error:'Enquiry not found.'},{status:404});
  await prisma.auditLog.create({data:{actorId:session.user.id,action:'ENQUIRY_STATUS',entityType:'ContactEnquiry',entityId:parsed.data.id,details:{status:parsed.data.status}}});
  return NextResponse.json({ok:true});
}
