import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-white">
      <div className="max-w-md w-full text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Access Denied</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          You do not have administrative privileges to access this area. Please contact your organization administrator if you believe this is a mistake.
        </p>
        <div className="pt-4 flex justify-center gap-3">
          <Link href="/">
            <Button variant="outline">Back to Storefront</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
