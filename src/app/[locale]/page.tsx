'use client';
import {useEffect,useMemo,useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight,ArrowUpRight,ChevronLeft,ChevronRight} from '@/components/icons';

type Entry={id:string;type:string;route:string;titleEn:string;titleMl:string|null;summaryEn:string|null;summaryMl:string|null;imageUrl:string;ctaLabelEn:string;ctaLabelMl:string;ctaUrl:string;displayOrder:number};
type Section={key:string;type:string;titleEn:string;titleMl:string|null;displayOrder:number};
type Data={sections:Section[];content:Entry[]};
const hrefSafe=(href:string)=>href.startsWith('/')&&!href.startsWith('//')||/^https:\/\//i.test(href);
const localImage=(url:string)=>url.startsWith('/')||/^https:\/\//i.test(url);

export default function HomePage(){
 const locale=useLocale();const t=useTranslations('Home');const ml=locale==='ml';const[content,setContent]=useState<Entry[]>([]);const[sections,setSections]=useState<Section[]>([]);const[slide,setSlide]=useState(0);const dir=`/${locale}`;
 useEffect(()=>{const controller=new AbortController();fetch('/api/public/homepage',{signal:controller.signal}).then(r=>r.ok?r.json():null).then((data:Data|null)=>{if(data){setSections(Array.isArray(data.sections)?data.sections:[]);setContent(Array.isArray(data.content)?data.content:[])}}).catch(()=>{});return()=>controller.abort()},[]);
 const enabled=useMemo(()=>[...sections].sort((a,b)=>a.displayOrder-b.displayOrder),[sections]);
 const hero=content.filter(item=>item.type==='Hero banners');const slides=hero.length?hero:[];const active=slides.length?slides[slide%slides.length]:null;
 const title=(entry:Entry)=>ml?(entry.titleMl||entry.titleEn):entry.titleEn;const summary=(entry:Entry)=>ml?(entry.summaryMl||entry.summaryEn):entry.summaryEn;
 const cards=(type:string)=>content.filter(item=>item.type===type);
 return <main>
  <section className="hero" aria-label={ml?'പ്രധാന ഉള്ളടക്കം':'Featured content'}>
   {active?.imageUrl&&localImage(active.imageUrl)?<Image className="hero-img" src={active.imageUrl} alt="" fill priority unoptimized style={{objectFit:'cover'}}/>:<div className="hero-img" style={{backgroundImage:"url('/images/community-hero.png')"}}/>}
   <div className="hero-inner"><span className="eyebrow">KERALA MUSLIM JAMAATH &nbsp; / &nbsp; COMMUNITY · SERVICE · SOLIDARITY</span><h1 className="serif">{active?title(active):ml?'ഒരുമയും സേവനവും.':'A community, moving forward together.'}</h1><p>{active?summary(active)||'':ml?'അംഗീകരിച്ച ഉള്ളടക്കം ഇവിടെ പ്രസിദ്ധീകരിക്കും.':'Approved public information will appear here.'}</p><div className="hero-ctas">{active?.ctaUrl&&hrefSafe(active.ctaUrl)?<Link className="btn-light" href={active.ctaUrl.startsWith('/')?`${dir}${active.ctaUrl}`:active.ctaUrl}>{(ml?active.ctaLabelMl:active.ctaLabelEn)||t('discover')} <ArrowRight size={15}/></Link>:<Link className="btn-light" href={`${dir}/initiatives`}>{t('discover')} <ArrowRight size={15}/></Link>}<Link className="text-link" href={`${dir}/about`}>{t('story')} <ArrowUpRight size={14}/></Link></div></div>
   {slides.length>1&&<div className="hero-foot"><div className="hero-slidecount"><span>0{slide+1}</span><i className="slide-line"/><span>0{slides.length}</span></div><div className="hero-controls"><button className="circle-btn" aria-label={ml?'മുമ്പത്തെ സ്ലൈഡ്':'Previous slide'} onClick={()=>setSlide((slide+slides.length-1)%slides.length)}><ChevronLeft size={17}/></button><button className="circle-btn" aria-label={ml?'അടുത്ത സ്ലൈഡ്':'Next slide'} onClick={()=>setSlide((slide+1)%slides.length)}><ChevronRight size={17}/></button></div></div>}
  </section>
  {enabled.map(section=>{const entries=cards(section.type);if(section.key==='hero')return null;if(section.key==='announcements')return <div className="announcement" key={section.key}><div className="announce-inner"><span className="announce-tag">{ml?(section.titleMl||'അറിയിപ്പ്'):(section.titleEn||'Announcement')}</span><span className="announce-text">{entries.length?title(entries[0]):ml?'പുതിയ ഔദ്യോഗിക അറിയിപ്പുകൾ പ്രസിദ്ധീകരിച്ചിട്ടില്ല.':'No official announcements have been published yet.'}</span>{entries[0]&&<Link className="announce-link" href={`${dir}${entries[0].route==='/'?'':entries[0].route}`} aria-label={ml?'അറിയിപ്പ് വായിക്കുക':'Read announcement'}><ArrowRight size={17}/></Link>}</div></div>;
   if(section.key==='districts')return <section className="section district-section" key={section.key}><div className="wrap"><div className="section-head"><div><span className="eyebrow">{ml?(section.titleMl||'ജില്ലകൾ'):section.titleEn}</span><h2 className="serif">{ml?'കേരളത്തിലെ ജില്ലാ ഡയറക്ടറി':'District directory'}</h2></div><Link href={`${dir}/districts`} className="arrow-link">{ml?'എല്ലാ ജില്ലകളും':'Explore districts'} <ArrowRight size={15}/></Link></div><p>{ml?'അംഗീകൃത പൊതുവിവരങ്ങൾ മാത്രം ഇവിടെ കാണിക്കും.':'Only approved public directory information is shown.'}</p></div></section>;
   return <section className={`section ${section.key==='initiatives'?'work-section':section.key==='leadership'?'leadership':section.key==='news'?'news-section':section.key==='events'?'events-section':section.key==='gallery'?'gallery-section':''}`} key={section.key}><div className="wrap"><div className="section-head"><div><span className="eyebrow">{ml?(section.titleMl||section.titleEn):section.titleEn}</span><h2 className="serif">{ml?(section.titleMl||section.titleEn):section.titleEn}</h2></div><Link className="arrow-link" href={`${dir}${entries[0]?.route?.split('/').slice(0,2).join('/')||'/'}`}>{ml?'ყველാം കാണുക':'View all'} <ArrowRight size={15}/></Link></div>
    {entries.length===0?<div className="placeholder-note">{ml?'പരിശോധിച്ച് അംഗീകരിച്ച ഉള്ളടക്കം ചേർത്താൽ ഇവിടെ പ്രസിദ്ധീകരിക്കും.':'Verified and approved content added in the admin studio will appear here.'}</div>:<div className="news-grid">{entries.slice(0,6).map(entry=><article className="news-card" key={entry.id}>{entry.imageUrl&&localImage(entry.imageUrl)&&<div className="news-img"><Image src={entry.imageUrl} width={1000} height={700} alt={title(entry)} unoptimized/></div>}<div className="news-meta"><span>{section.type}</span><span>{ml?'അംഗീകരിച്ചത്':'PUBLISHED'}</span></div><h3><Link href={`${dir}${entry.route==='/'?'':entry.route}`}>{title(entry)}</Link></h3>{summary(entry)&&<p>{summary(entry)}</p>}{entry.ctaUrl&&hrefSafe(entry.ctaUrl)&&<Link className="news-read" href={entry.ctaUrl.startsWith('/')?`${dir}${entry.ctaUrl}`:entry.ctaUrl}>{(ml?entry.ctaLabelMl:entry.ctaLabelEn)|| (ml?'കൂടുതൽ അറിയുക':'Read more')} <ArrowRight size={13}/></Link>}</article>)}</div>}
   </div></section>;
  })}
  <section className="contact-band"><div className="contact-inner"><div><span className="eyebrow">{ml?'ബന്ധപ്പെടുക':'GET IN TOUCH'}</span><h2 className="serif">{t('contactTitle')}</h2></div><Link href={`${dir}/contact`} className="btn-outline-light">{t('contactCta')} <ArrowRight size={16}/></Link></div></section>
 </main>
}
