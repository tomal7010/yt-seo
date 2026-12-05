'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame } from 'lucide-react';
import type { VphHistoryItem } from '@/types';

interface VphChartProps {
  vphHistory: VphHistoryItem[];
  currentVph: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 shadow-md text-xs">
        <p className="font-semibold text-slate-700 dark:text-slate-300">{label}</p>
        <p className="font-mono font-bold text-amber-600 dark:text-amber-400 mt-0.5">
          {payload[0].value} VPH
        </p>
      </div>
    );
  }
  return null;
};

export const VphChart: React.FC<VphChartProps> = ({ vphHistory, currentVph }) => {
  return (
    <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-xs transition-colors duration-250">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-amber-500 dark:text-amber-400" /> VPH (Views Per Hour) Growth Chart
        </h4>
        <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold font-mono">
          Current: {currentVph} VPH
        </span>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={vphHistory}>
            <defs>
              <linearGradient id="vphGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.3} />
            <XAxis dataKey="hour" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="vph"
              stroke="#f59e0b"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#vphGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
