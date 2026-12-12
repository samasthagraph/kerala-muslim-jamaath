import {NextResponse} from 'next/server';
import {auth} from '@/auth';
import {prisma} from '@/lib/prisma';

export const runtime='nodejs';export const dynamic='force-dynamic';
export async function GET(){const session=await auth();if(!session?.user)return NextResponse.json({error:'Unauthorized'},{status:401});if(!['SUPER_ADMIN','REVIEWER'].includes(session.user.role))return NextResponse.json({error:'Forbidden'},{status:403});const rows=await prisma.auditLog.findMany({orderBy:{createdAt:'desc'},take:200,include:{actor:{select:{username:true,name:true}}}});return NextResponse.json(rows,{headers:{'Cache-Control':'no-store'}})}
