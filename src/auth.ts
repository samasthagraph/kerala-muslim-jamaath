import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {prisma} from '@/lib/prisma';

const credentialsSchema=z.object({identifier:z.string().trim().min(3).max(254),password:z.string().min(1).max(200)});

export const {handlers,auth,signIn,signOut}=NextAuth({
  // Vercel terminates TLS before proxying requests to the function. Explicitly trust
  // the platform host so Auth.js does not fail every production callback.
  trustHost:process.env.AUTH_TRUST_HOST==='true'||!!process.env.VERCEL,
  session:{strategy:'jwt'},
  pages:{signIn:'/admin/login'},
  providers:[Credentials({
    credentials:{identifier:{label:'Username or email',type:'text'},password:{label:'Password',type:'password'}},
    authorize:async credentials=>{
      const parsed=credentialsSchema.safeParse(credentials);
      if(!parsed.success)return null;
      const identifier=parsed.data.identifier.toLowerCase();
      const user=await prisma.user.findFirst({where:{OR:[{username:identifier},{email:identifier}]}});
      if(!user?.active||!(await bcrypt.compare(parsed.data.password,user.passwordHash)))return null;
      return {id:user.id,name:user.name,email:user.email,role:user.role,districtId:user.districtId};
    }
  })],
  callbacks:{
    jwt({token,user}){
      if(user){token.role=user.role;token.districtId=user.districtId;}
      return token;
    },
    session({session,token}){
      if(session.user){session.user.id=token.sub??'';if(token.role)session.user.role=token.role;session.user.districtId=token.districtId??null;}
      return session;
    }
  }
});
