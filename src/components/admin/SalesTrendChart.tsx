'use client';
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { MOCK_SALES_DATA } from '../../data/mockData';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';

export function SalesTrendChart({ timeframe }: { timeframe: '7d' | '30d' | '12m' }) {
  const data = useMemo(() => MOCK_SALES_DATA.slice(- (timeframe === '7d' ? 7 : 30)), [timeframe]);
  const maxValue = Math.max(...data.map((d) => d.revenue));

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Revenue Trends</CardTitle>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        <div className="h-40 sm:h-64 w-full relative">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className="text-accent-500" stopOpacity="0.3" stopColor="currentColor" />
                <stop offset="100%" className="text-accent-500" stopOpacity="0" stopColor="currentColor" />
              </linearGradient>
            </defs>
            <motion.path
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              d={`M 0 ${100 - (data[0].revenue / maxValue) * 80} ${data.map((d, i) => `L ${(i / (data.length - 1)) * 100} ${100 - (d.revenue / maxValue) * 80}`).join(' ')} V 100 H 0 Z`}
              fill="url(#grad)"
            />
            <motion.path
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, ease: 'easeInOut' }}
              d={`M 0 ${100 - (data[0].revenue / maxValue) * 80} ${data.map((d, i) => `L ${(i / (data.length - 1)) * 100} ${100 - (d.revenue / maxValue) * 80}`).join(' ')}`}
              fill="none"
              stroke="currentColor"
              className="text-accent-500"
              strokeWidth="2"
            />
          </svg>
        </div>
      </CardContent>
    </Card>
  );
}
