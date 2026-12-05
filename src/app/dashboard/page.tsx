import { redirect } from 'next/navigation';

export default function DashboardRedirectPage(): never {
  redirect('/');
}
