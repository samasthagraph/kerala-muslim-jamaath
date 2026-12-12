import {initiatives,stories} from '@/data/site';
import type {Prisma,PrismaClient} from '@/generated/prisma/client';

type SeedItem={kind:string;slug:string;route:string;titleEn:string;titleMl:string;summaryEn:string;summaryMl:string;bodyEn?:string;bodyMl?:string;imageUrl?:string;ctaLabelEn?:string;ctaLabelMl?:string;ctaUrl?:string;displayOrder?:number};
const reviewNote='Illustrative website content. Replace with verified organisational information before publication as official content.';
const items:SeedItem[]=[
 ...[
  {slug:'hero-community',titleEn:'A community, moving forward together.',titleMl:'ഒരുമിച്ച് മുന്നോട്ട് നീങ്ങുന്ന സമൂഹം.',summaryEn:'Working alongside communities across Kerala to support dignity, opportunity and a more compassionate society.',summaryMl:'മാന്യതയും അവസരവും കരുതലും നിറഞ്ഞ സമൂഹത്തിനായി കേരളത്തിലുടനീളം ജനങ്ങളോടൊപ്പം.',imageUrl:'/images/community-hero.png'},
  {slug:'hero-care',titleEn:'Care that brings us together.',titleMl:'കരുതലിലൂടെ കൂടിച്ചേരാം.',summaryEn:'Care, connection and community — a shared invitation to take part.',summaryMl:'കരുതലും ബന്ധവും കൂട്ടായ്മയും — പങ്കുചേരാനുള്ള ക്ഷണം.',imageUrl:initiatives[1].image},
  {slug:'hero-together',titleEn:'Together, we can shape what comes next.',titleMl:'നാളെയ്ക്കായി ഒരുമിച്ച് പ്രവർത്തിക്കാം.',summaryEn:'A sample message for the community hero. Replace with approved public copy.',summaryMl:'ഹോംപേജ് ഹീറോയ്ക്കുള്ള മാതൃകാ സന്ദേശം. അംഗീകരിച്ച ഉള്ളടക്കം ചേർക്കുക.',imageUrl:stories[1].image},
 ].map((x,index)=>({kind:'Hero banners',route:'/',...x,bodyEn:reviewNote,bodyMl:'മാതൃകാ വെബ്സൈറ്റ് ഉള്ളടക്കം · പ്രസിദ്ധീകരിക്കുന്നതിന് മുമ്പ് ഔദ്യോഗികമായി സ്ഥിരീകരിക്കുക.',ctaLabelEn:'Discover our work',ctaLabelMl:'പ്രവർത്തനങ്ങൾ അറിയാം',ctaUrl:'/initiatives',displayOrder:index})),
 {kind:'Announcements',slug:'community-preview-note',route:'/',titleEn:'A note from our community',titleMl:'സമൂഹത്തിൽ നിന്നൊരു അറിയിപ്പ്',summaryEn:'This website is in preview. Official announcements will be published here once verified.',summaryMl:'വെബ്സൈറ്റ് ഇപ്പോൾ പ്രിവ്യൂ ഘട്ടത്തിലാണ്. ഔദ്യോഗിക അറിയിപ്പുകൾ സ്ഥിരീകരിച്ച ശേഷം ഇവിടെ പ്രസിദ്ധീകരിക്കും.',bodyEn:reviewNote},
 {kind:'Pages',slug:'home-about',route:'/about',titleEn:'Service begins by listening.',titleMl:'കേട്ടറിയുന്നതിൽ നിന്നാണ് സേവനം തുടങ്ങുന്നത്.',summaryEn:'Kerala Muslim Jamaath is a community organisation committed to supporting people and strengthening the bonds that bring us together. This is illustrative preview copy; replace it with the approved organisation profile.',summaryMl:'ജനങ്ങളെ പിന്തുണയ്ക്കാനും പരസ്പര ബന്ധങ്ങൾ ശക്തിപ്പെടുത്താനും പ്രതിജ്ഞാബദ്ധമായ ഒരു സാമൂഹിക കൂട്ടായ്മയാണ് കേരള മുസ്‌ലിം ജമാഅത്ത്. ഇത് മാതൃകാ ഉള്ളടക്കമാണ്; അംഗീകരിച്ച സംഘടനാ പരിചയം ചേർക്കുക.',bodyEn:reviewNote,bodyMl:'മാതൃകാ വെബ്സൈറ്റ് ഉള്ളടക്കം · അംഗീകരിച്ച സംഘടനാ പരിചയം ചേർക്കുക.',imageUrl:'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=1200&q=85',ctaLabelEn:'A little more about us',ctaLabelMl:'ഞങ്ങളെ അറിയാം',ctaUrl:'/about'},
 ...[
  {slug:'stat-districts',titleEn:'14',titleMl:'14',summaryEn:'Districts in Kerala',summaryMl:'കേരളത്തിലെ ജില്ലകൾ'},
  {slug:'stat-care',titleEn:'Care',titleMl:'കരുതൽ',summaryEn:'at the heart of service',summaryMl:'സേവനത്തിന്റെ ഹൃദയത്തിൽ'},
  {slug:'stat-together',titleEn:'Together',titleMl:'ഒരുമിച്ച്',summaryEn:'from local roots',summaryMl:'നാട്ടിൽ വേരൂന്നി'},
 ].map((x,index)=>({kind:'Impact statistics',route:'/',...x,bodyEn:reviewNote,displayOrder:index})),
 ...initiatives.map((entry,index)=>({kind:'Initiatives',slug:`initiative-${index+1}`,route:`/initiatives/initiative-${index+1}`,titleEn:entry.title,titleMl:entry.ml,summaryEn:`${entry.category} · illustrative website content. Replace with approved programme information.`,summaryMl:'മാതൃകാ പ്രവർത്തന മേഖല · അംഗീകരിച്ച ഔദ്യോഗിക വിവരങ്ങൾ ചേർക്കുക.',bodyEn:reviewNote,bodyMl:'മാതൃകാ ഉള്ളടക്കം · പ്രസിദ്ധീകരിക്കുന്നതിന് മുമ്പ് സ്ഥിരീകരിക്കുക.',imageUrl:entry.image,displayOrder:index})),
 {kind:'Leadership',slug:'leadership-preview',route:'/leadership/profile',titleEn:'Leadership profiles, shared with care.',titleMl:'കരുതലോടെ നേതൃത്വ പ്രൊഫൈലുകൾ.',summaryEn:'Names and designations will be published after official verification. This is an illustrative profile card.',summaryMl:'ഔദ്യോഗികമായി സ്ഥിരീകരിച്ച ശേഷം പേരുകളും ചുമതലകളും പ്രസിദ്ധീകരിക്കും. ഇത് മാതൃകാ പ്രൊഫൈൽ കാർഡാണ്.',bodyEn:reviewNote,bodyMl:'മാതൃകാ ഉള്ളടക്കം · പേരുകളോ പദവികളോ ചേർത്തിട്ടില്ല.',imageUrl:'https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=850&q=85'},
 ...stories.map((entry,index)=>({kind:'News & categories',slug:`news-story-${index+1}`,route:`/news/story-${index+1}`,titleEn:entry.title,titleMl:['സമൂഹത്തിൽ കരുതലിന്റെ ചെറിയ നിമിഷങ്ങൾ','യുവാക്കൾ നാളെയെ രൂപപ്പെടുത്തുമ്പോൾ','പ്രാദേശിക പ്രവർത്തനം, പങ്കിട്ട പ്രതിബദ്ധത'][index],summaryEn:`${entry.category} · ${entry.date} · sample editorial story.`,summaryMl:'മാതൃകാ വാർത്താ ഉള്ളടക്കം · ഔദ്യോഗിക വിവരങ്ങൾ സ്ഥിരീകരിക്കുക.',bodyEn:reviewNote,bodyMl:'മാതൃകാ ഉള്ളടക്കം · പ്രസിദ്ധീകരിക്കുന്നതിന് മുമ്പ് സ്ഥിരീകരിക്കുക.',imageUrl:entry.image,displayOrder:index})),
 ...[
  {titleEn:'Upcoming gatherings, shared soon',titleMl:'വരാനിരിക്കുന്ന കൂടിച്ചേരലുകൾ ഉടൻ അറിയാം',summaryEn:'Date and location are placeholders until confirmed.',summaryMl:'സ്ഥിരീകരണം ലഭിക്കുന്നതുവരെ തീയതിയും സ്ഥലവും മാതൃക മാത്രമാണ്.'},
  {titleEn:'A space for learning and conversation',titleMl:'പഠനത്തിനും സംവാദത്തിനും ഒരിടം',summaryEn:'Sample event listing · details to be confirmed.',summaryMl:'മാതൃകാ പരിപാടി · വിശദാംശങ്ങൾ സ്ഥിരീകരിക്കേണ്ടതാണ്.'},
  {titleEn:'The next chance to come together',titleMl:'ഒരുമിച്ച് ചേരാനുള്ള അടുത്ത അവസരം',summaryEn:'Sample event listing · date and venue to be confirmed.',summaryMl:'മാതൃകാ പരിപാടി · തീയതിയും വേദിയും സ്ഥിരീകരിക്കണം.'},
 ].map((x,index)=>({kind:'Events',slug:`event-${index+1}`,route:`/events/event-${index+1}`,...x,bodyEn:reviewNote,displayOrder:index})),
 ...[stories[0],initiatives[0],stories[2],initiatives[3],stories[1]].map((entry,index)=>({kind:'Photo albums',slug:`photo-album-${index+1}`,route:`/gallery/album-${index+1}`,titleEn:`Moments together · 0${index+1}`,titleMl:`ഒരുമിച്ചുള്ള നിമിഷങ്ങൾ · 0${index+1}`,summaryEn:'Sample gallery image · replace with an approved photo album.',summaryMl:'മാതൃകാ ഗാലറി ചിത്രം · അംഗീകരിച്ച ഫോട്ടോ ആൽബം ചേർക്കുക.',bodyEn:reviewNote,imageUrl:entry.image,displayOrder:index})),
 {kind:'Video gallery',slug:'video-sample',route:'/videos/community-video',titleEn:'Community video',titleMl:'സമൂഹ വീഡിയോ',summaryEn:'Sample video gallery entry · replace with a verified title and video URL.',summaryMl:'മാതൃകാ വീഡിയോ ഗാലറി എൻട്രി · സ്ഥിരീകരിച്ച തലക്കെട്ടും വീഡിയോ ലിങ്കും ചേർക്കുക.',bodyEn:reviewNote},
 ...['Community partners','Associated organisations','Local initiatives','Public institutions'].map((name,index)=>({kind:'Organisations',slug:`organisation-${index+1}`,route:`/organisations/organisation-${index+1}`,titleEn:name,titleMl:['സമൂഹ പങ്കാളികൾ','ബന്ധപ്പെട്ട സംഘടനകൾ','പ്രാദേശിക സംരംഭങ്ങൾ','പൊതു സ്ഥാപനങ്ങൾ'][index],summaryEn:'Sample label only · replace with verified public information.',summaryMl:'മാതൃകാ പേര് മാത്രം · സ്ഥിരീകരിച്ച പൊതു വിവരങ്ങൾ ചേർക്കുക.',bodyEn:reviewNote,displayOrder:index})),
 {kind:'Downloads',slug:'publications-preview',route:'/downloads/publication',titleEn:'Publications and resources',titleMl:'പ്രസിദ്ധീകരണങ്ങളും വിഭവങ്ങളും',summaryEn:'Sample publication listing · add verified document details and a public file link.',summaryMl:'മാതൃകാ പ്രസിദ്ധീകരണ പട്ടിക · സ്ഥിരീകരിച്ച രേഖാ വിവരങ്ങളും പൊതു ലിങ്കും ചേർക്കുക.',bodyEn:reviewNote},
];

export async function ensureDemoContent(db:PrismaClient,authorId:string){
 const kinds=[...new Set(items.map(item=>item.kind))];
 const existing=await db.contentRecord.findMany({where:{kind:{in:kinds}},select:{id:true,kind:true,slugEn:true,status:true,visibility:true,payload:true}});
 // A deleted demo entry must stay deleted. Keep tombstones in the audit table so
 // bootstrap never re-creates an item on the next admin page load.
 const deletedDemos=await db.auditLog.findMany({where:{action:'CONTENT_DELETE',entityType:'DemoContentSeed'},select:{entityId:true}});
 const deletedDemoKeys=new Set(deletedDemos.flatMap(row=>row.entityId?[row.entityId]:[]));
 const byKey=new Map(existing.map(row=>[`${row.kind}:${row.slugEn}`,row]));
 const managed=new Set(items.map(item=>`${item.kind}:${item.slug}`));
 const stale=existing.filter(row=>{const payload=row.payload&&typeof row.payload==='object'&&!Array.isArray(row.payload)?row.payload as Record<string,unknown>:{};return payload.demo===true&&!managed.has(`${row.kind}:${row.slugEn}`)});
 if(stale.length)await db.contentRecord.deleteMany({where:{id:{in:stale.map(row=>row.id)}}});
 const missing:Prisma.ContentRecordCreateManyInput[]=[];
 const needsPublishing:Array<{id:string;item:SeedItem;payload:Record<string,string|boolean>}>=[];
 for(const item of items){
  const key=`${item.kind}:${item.slug}`;
  const current=byKey.get(key);
  const payload={route:item.route,imageUrl:item.imageUrl??'',ctaLabelEn:item.ctaLabelEn??'',ctaLabelMl:item.ctaLabelMl??'',ctaUrl:item.ctaUrl??'',demo:true};
  if(!current){if(!deletedDemoKeys.has(key))missing.push({kind:item.kind,slugEn:item.slug,titleEn:item.titleEn,titleMl:item.titleMl,summaryEn:item.summaryEn,summaryMl:item.summaryMl,bodyEn:item.bodyEn??null,bodyMl:item.bodyMl??null,status:'PUBLISHED',visibility:'PUBLIC',displayOrder:item.displayOrder??0,featured:false,publishedAt:new Date(),authorId,payload});continue;}
  const oldPayload=current.payload&&typeof current.payload==='object'&&!Array.isArray(current.payload)?current.payload as Record<string,unknown>:{};
  if(oldPayload.demo===true&&(current.status!=='PUBLISHED'||current.visibility!=='PUBLIC')){
   needsPublishing.push({id:current.id,item,payload});
  }
 }
 if(missing.length)await db.contentRecord.createMany({data:missing,skipDuplicates:true});
 for(const row of needsPublishing){const{item,payload}=row;await db.contentRecord.update({where:{id:row.id},data:{titleEn:item.titleEn,titleMl:item.titleMl,summaryEn:item.summaryEn,summaryMl:item.summaryMl,bodyEn:item.bodyEn??null,bodyMl:item.bodyMl??null,status:'PUBLISHED',visibility:'PUBLIC',displayOrder:item.displayOrder??0,publishedAt:new Date(),payload}})}
 return {created:missing.length,published:needsPublishing.length};
}
