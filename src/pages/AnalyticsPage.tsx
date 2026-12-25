import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader } from '../components/ui/Primitives';
import { formatCompactIDR, formatIDR, formatNumber, formatPercent } from '../lib/format';

const COLORS = ['#2563EB', '#0B1936', '#10B981', '#F59E0B', '#6366F1'];

export const AnalyticsPage: React.FC = () => {
  const { state, getBrand } = useStore();

  const brandChart = useMemo(() => {
    const map = new Map<string, { name: string; gmv: number; commission: number }>();
    state.transactions
      .filter((t) => t.status === 'Completed')
      .forEach((t) => {
        const b = getBrand(t.brandId);
        const key = b?.id || t.brandId;
        const cur = map.get(key) || { name: b?.name.split(' ').slice(0, 2).join(' ') || key, gmv: 0, commission: 0 };
        cur.gmv += t.grossAmount;
        cur.commission += t.commissionAmount;
        map.set(key, cur);
      });
    return Array.from(map.values()).sort((a, b) => b.gmv - a.gmv);
  }, [state.transactions, getBrand]);

  const marketplaceSplit = useMemo(() => {
    const map = new Map<string, number>();
    state.transactions.forEach((t) => {
      map.set(t.marketplace, (map.get(t.marketplace) || 0) + t.grossAmount);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [state.transactions]);

  const totalClicks = state.links.reduce((s, l) => s + l.clicks, 0);
  const totalUnique = state.links.reduce((s, l) => s + l.uniqueClicks, 0);
  const totalConv = state.links.reduce((s, l) => s + l.conversions, 0);
  const totalGmv = state.transactions.filter((t) => t.status === 'Completed').reduce((s, t) => s + t.grossAmount, 0);
  const totalComm = state.commissions.filter((c) => c.status !== 'Clawback').reduce((s, c) => s + c.amount, 0);
  const epc = totalClicks > 0 ? totalComm / totalClicks : 0;

  const funnel = [
    { stage: 'Total Klik First-Party', value: totalClicks, pct: 100 },
    { stage: 'Klik Unik Tervalidasi', value: totalUnique, pct: totalClicks ? Math.round((totalUnique / totalClicks) * 100) : 0 },
    { stage: 'Konversi Teratribusi', value: totalConv, pct: totalClicks ? Number(((totalConv / totalClicks) * 100).toFixed(1)) : 0 },
  ];

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Analisis performa Brand, distribusi marketplace, funnel konversi, dan EPC (Earnings Per Click)."
        badge={<DemoBadge label="DEMO DATA" />}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total GMV Completed', value: formatCompactIDR(totalGmv) },
          { label: 'EPC (Earnings Per Click)', value: formatIDR(epc) },
          { label: 'Unique Click Ratio', value: formatPercent(totalClicks ? (totalUnique / totalClicks) * 100 : 0) },
          { label: 'Average Order Value', value: formatIDR(totalGmv / Math.max(1, state.transactions.filter((t) => t.status === 'Completed').length)) },
        ].map((item) => (
          <div key={item.label} className="os-card p-5">
            <div className="text-xs font-semibold text-slate-500">{item.label}</div>
            <div className="text-2xl font-extrabold text-navy-950 tabular-nums mt-1.5">{item.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="os-card p-5 lg:col-span-7">
          <h2 className="text-base font-bold text-navy-950 mb-4">GMV vs Komisi per Brand</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandChart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}jt`} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val: number) => formatIDR(val)} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar dataKey="gmv" name="GMV" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="commission" name="Komisi" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="os-card p-5 lg:col-span-5">
          <h2 className="text-base font-bold text-navy-950 mb-4">Distribusi Marketplace</h2>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={marketplaceSplit} dataKey="value" nameKey="name" innerRadius={56} outerRadius={86} paddingAngle={3}>
                  {marketplaceSplit.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => formatIDR(val)} contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {marketplaceSplit.map((m, idx) => (
              <div key={m.name} className="flex items-center justify-between text-xs rounded-lg bg-canvas px-2.5 py-1.5">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <span className="font-medium text-navy-900 truncate">{m.name}</span>
                </span>
                <span className="font-bold text-slate-700 tabular-nums shrink-0">{formatCompactIDR(m.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="os-card p-5">
        <h2 className="text-base font-bold text-navy-950 mb-4">Conversion Funnel (First-Party Tracking)</h2>
        <div className="space-y-4">
          {funnel.map((step, idx) => (
            <div key={step.stage}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-navy-950">{step.stage}</span>
                <span className="tabular-nums text-slate-600">
                  <strong className="text-navy-950">{formatNumber(step.value)}</strong> ({step.pct}%)
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.max(step.pct, 4)}%`,
                    backgroundColor: idx === 0 ? '#0B1936' : idx === 1 ? '#2563EB' : '#10B981',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
