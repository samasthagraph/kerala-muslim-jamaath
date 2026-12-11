import type {Role} from '@/generated/prisma/client';

export function canEditContent(role:Role){return role==='SUPER_ADMIN'||role==='CONTENT_ADMIN';}
export function canPublish(role:Role){return role==='SUPER_ADMIN';}
export function canReview(role:Role){return role==='SUPER_ADMIN'||role==='REVIEWER';}
