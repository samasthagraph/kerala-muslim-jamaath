import {NextResponse} from 'next/server';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';

export const runtime='nodejs';
export const dynamic='force-dynamic';
const inputSchema=z.object({name:z.string().trim().min(2).max(120),email:z.email().max(254),subject:z.string().trim().min(2).max(180),message:z.string().trim().min(10).max(5000)});
const windows=new Map<string,{count:number;reset:number}>();

export async function POST(request:Request){
  const ip=request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';
  const now=Date.now();
  const bucket=windows.get(ip);
  if(bucket&&bucket.reset>now&&bucket.count>=5)return NextResponse.json({error:'Please wait before sending another message.'},{status:429});
  if(!bucket||bucket.reset<=now)windows.set(ip,{count:1,reset:now+60*60*1000});else bucket.count++;
  const parsed=inputSchema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:'Please check the form fields and try again.'},{status:400});
  await prisma.contactEnquiry.create({data:parsed.data});
  return NextResponse.json({ok:true},{status:201});
}
