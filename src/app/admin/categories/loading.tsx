import React from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';

export default function Loading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div>
        <div className="h-8 w-48 bg-slate-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-4 w-72 bg-slate-100 dark:bg-zinc-900 rounded mt-2"></div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="h-6 w-32 bg-slate-200 dark:bg-zinc-800 rounded"></div>
          <div className="h-10 w-40 bg-slate-200 dark:bg-zinc-800 rounded-lg"></div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-12 w-full bg-slate-100 dark:bg-zinc-800 rounded-lg"></div>
            <div className="h-12 w-full bg-slate-100 dark:bg-zinc-800 rounded-lg"></div>
            <div className="h-12 w-full bg-slate-100 dark:bg-zinc-800 rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
