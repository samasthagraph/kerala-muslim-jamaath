import AdminConsole from '@/components/AdminConsole';
import {auth} from '@/auth';
import {redirect} from 'next/navigation';
export const metadata={title:'Content Studio | Kerala Muslim Jamaath',robots:{index:false,follow:false}};
export default async function AdminPage(){const session=await auth();if(!session?.user)redirect('/admin/login');return <AdminConsole user={session.user}/>}
