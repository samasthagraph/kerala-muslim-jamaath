import type {Role} from '@/generated/prisma/client';
import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface User { role:Role; districtId:string|null }
  interface Session { user:{id:string;name?:string|null;email?:string|null;image?:string|null;role:Role;districtId:string|null} }
}

declare module 'next-auth/jwt' {
  interface JWT { role?:Role; districtId?:string|null }
}
