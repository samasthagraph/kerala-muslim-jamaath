'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useLocale} from 'next-intl';
import {type CmsEntry} from '@/data/cms';

function clean(path:string|undefined){return `/${(path||'').trim().replace(/^\/+|\/+$/g,'')}`.replace(/^\/$/,'/');}
function safeHref(href:string){return href.startsWith('/')&&!href.startsWith('//')||/^https:\/\//i.test(href);}

export default function PublishedContent({route,includeChildren=false}:{route:string;includeChildren?:boolean}){
  const locale=useLocale();
  const[entries,setEntries]=useState<CmsEntry[]>([]);
  useEffect(()=>{const controller=new AbortController();fetch(`/api/public/content?route=${encodeURIComponent(route)}&includeChildren=${includeChildren}`,{signal:controller.signal}).then(response=>response.ok?response.json():[]).then((data:unknown)=>setEntries(Array.isArray(data)?data as CmsEntry[]:[])).catch(()=>setEntries([]));return()=>controller.abort()},[route,includeChildren]);
  const published=entries.filter(e=>e&&typeof e.route==='string'&&(clean(e.route)===clean(route)||(includeChildren&&clean(e.route).startsWith(`${clean(route).replace(/\/$/,'')}/`))));
  if(!published.length)return null;
  return <section className="section cms-published" aria-label={locale==='ml'?'അംഗീകരിച്ച ഉള്ളടക്കം':'Published content'}><div className="wrap">{published.map(item=>{const ml=locale==='ml';const title=ml?(item.titleMl||item.titleEn):item.titleEn;const summary=ml?(item.summaryMl||item.summaryEn):item.summaryEn;const body=ml?(item.bodyMl||item.bodyEn):item.bodyEn;const label=ml?(item.ctaLabelMl||item.ctaLabelEn):item.ctaLabelEn;const href=`/${locale}${clean(item.route)==='/'?'':clean(item.route)}`;const isChild=clean(item.route)!==clean(route);return <article className="cms-published-item" key={item.id}><span className="eyebrow">{item.type}</span><h2 className="serif">{isChild?<Link href={href}>{title}</Link>:title}</h2>{summary&&<p>{summary}</p>}{item.imageUrl&&<Image className="cms-content-image" src={item.imageUrl} alt={title} width={1200} height={720} unoptimized/>}{body&&<div className="cms-content-body">{body.split(/\n\s*\n/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>}{label&&safeHref(item.ctaUrl)&&<a className="arrow-link" href={item.ctaUrl}>{label}<span aria-hidden="true"> ↗</span></a>}{isChild&&<Link className="arrow-link" href={href}>{ml?'കൂടുതൽ വായിക്കുക':'Read more'}<span aria-hidden="true"> ↗</span></Link>}</article>})}</div></section>;
}
