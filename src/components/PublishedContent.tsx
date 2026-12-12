'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useState} from 'react';
import {useLocale} from 'next-intl';
import {ArrowRight,ArrowUpRight} from './icons';
import {type CmsEntry} from '@/data/cms';

function clean(path:string|undefined){return `/${(path||'').trim().replace(/^\/+|\/+$/g,'')}`.replace(/^\/$/,'/');}
function safeHref(href:string){return href.startsWith('/')&&!href.startsWith('//')||/^https:\/\//i.test(href);}
function localImage(url:string){return url.startsWith('/')||/^https:\/\//i.test(url);}
export default function PublishedContent({route,includeChildren=false,kind}:{route:string;includeChildren?:boolean;kind?:string}){
  const locale=useLocale();const ml=locale==='ml';
  const[entries,setEntries]=useState<CmsEntry[]>([]);const[loaded,setLoaded]=useState(false);
  useEffect(()=>{const controller=new AbortController();const query=new URLSearchParams({route,includeChildren:String(includeChildren)});if(kind)query.set('kind',kind);fetch(`/api/public/content?${query}`,{signal:controller.signal}).then(response=>response.ok?response.json():[]).then((data:unknown)=>setEntries(Array.isArray(data)?data as CmsEntry[]:[])).catch(()=>setEntries([])).finally(()=>setLoaded(true));return()=>controller.abort()},[route,includeChildren,kind]);
  const published=entries.filter(e=>e&&typeof e.route==='string'&&(clean(e.route)===clean(route)||(includeChildren&&clean(e.route).startsWith(`${clean(route).replace(/\/$/,'')}/`))));
  if(!loaded)return <section className="section cms-published" aria-busy="true"><div className="wrap"><p className="cms-loading">{ml?'ഉള്ളടക്കം ലഭ്യമാക്കുന്നു…':'Loading published content…'}</p></div></section>;
  if(!published.length)return includeChildren&&clean(route)!=='/'?<section className="section cms-published"><div className="wrap"><div className="content-empty">{ml?'പരിശോധിച്ച് പ്രസിദ്ധീകരിച്ച ഉള്ളടക്കം ഉടൻ ഇവിടെ കാണാം.':'Published content will appear here once added and approved.'}</div></div></section>:null;
  if(includeChildren)return <section className="section cms-published"><div className="wrap"><div className="bento cms-bento">{published.map((item,index)=>{const title=ml?(item.titleMl||item.titleEn):item.titleEn;const summary=ml?(item.summaryMl||item.summaryEn):item.summaryEn;const detailHref=`/${locale}${clean(item.route)==='/'?'':clean(item.route)}`;const image=item.imageUrl&&localImage(item.imageUrl);return <Link className="bento-card cms-bento-card" href={detailHref} key={item.id}>{image?<Image src={item.imageUrl} width={1200} height={900} sizes="(max-width: 760px) 90vw, 45vw" alt={title} unoptimized/>:<div className="cms-bento-placeholder"/>}<div className="bento-content"><div><span className="bento-number">{String(index+1).padStart(2,'0')} / {item.isDemo?'SAMPLE':item.type.toUpperCase()}</span><h3>{title}</h3>{summary&&<p>{summary}</p>}</div><ArrowUpRight size={20}/></div></Link>})}</div></div></section>;
  return <section className="section cms-published"><div className="wrap"><div className="cms-article-list">{published.map(item=>{const title=ml?(item.titleMl||item.titleEn):item.titleEn;const summary=ml?(item.summaryMl||item.summaryEn):item.summaryEn;const body=ml?(item.bodyMl||item.bodyEn):item.bodyEn;const label=ml?(item.ctaLabelMl||item.ctaLabelEn):item.ctaLabelEn;const isChild=clean(item.route)!==clean(route);const href=`/${locale}${clean(item.route)==='/'?'':clean(item.route)}`;return <article className="cms-published-item" key={item.id}><span className="eyebrow">{item.isDemo?(ml?'માતૃકા · ':'SAMPLE · '):''}{item.type}</span><h2 className="serif">{isChild?<Link href={href}>{title}</Link>:title}</h2>{summary&&<p>{summary}</p>}{item.imageUrl&&localImage(item.imageUrl)&&<Image className="cms-content-image" src={item.imageUrl} alt={title} width={1200} height={720} unoptimized/>}{body&&<div className="cms-content-body">{body.split(/\n\s*\n/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}</div>}{label&&safeHref(item.ctaUrl)&&<a className="arrow-link" href={item.ctaUrl}>{label}<span aria-hidden="true"> ↗</span></a>}{isChild&&<Link className="arrow-link" href={href}>{ml?'കൂടുതൽ വായിക്കുക':'Read more'} <ArrowRight size={14}/></Link>}</article>})}</div></div></section>;
}
