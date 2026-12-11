import type {MetadataRoute} from 'next';
const base=process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,'');
export default function sitemap():MetadataRoute.Sitemap{if(!base)return[];const routes=['','about','history','leadership','initiatives','news','events','gallery','videos','organisations','districts','downloads','contact','privacy','terms','search'];return routes.flatMap(route=>['en','ml'].map(locale=>({url:`${base}/${locale}${route?`/${route}`:''}`,lastModified:new Date(),alternates:{languages:{en:`${base}/en${route?`/${route}`:''}`,ml:`${base}/ml${route?`/${route}`:''}`}}})));}
