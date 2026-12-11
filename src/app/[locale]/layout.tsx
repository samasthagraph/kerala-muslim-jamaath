import {NextIntlClientProvider} from 'next-intl';
import {getMessages,setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {routing} from '@/i18n/routing';
import {Shell} from '@/components/SiteChrome';
import LocaleDocument from '@/components/LocaleDocument';
export function generateStaticParams(){return routing.locales.map(locale=>({locale}));}
export default async function LocaleLayout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){const{locale}=await params;if(!routing.locales.includes(locale as 'en'|'ml'))notFound();setRequestLocale(locale);const messages=await getMessages();return <NextIntlClientProvider messages={messages}><LocaleDocument locale={locale}/><Shell>{children}</Shell></NextIntlClientProvider>}
