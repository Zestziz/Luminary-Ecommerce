'use client';
import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
}

export function StatCard({ title, value, change, trend, icon: Icon }: StatCardProps) {
  const TrendIcon = trend === 'up' ? ArrowUpRight : trend === 'down' ? ArrowDownRight : Minus;
  const trendColor = trend === 'up' ? 'text-emerald-600 dark:text-emerald-400' : trend === 'down' ? 'text-red-600 dark:text-red-400' : 'text-slate-400';

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <div className="p-2 bg-slate-100 dark:bg-zinc-800 rounded-lg text-slate-600 dark:text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-4 flex items-baseline gap-2">
          <h4 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</h4>
          <div className={cn('flex items-center text-sm font-medium', trendColor)}>
            <TrendIcon className="w-4 h-4" />
            {Math.abs(change)}%
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
