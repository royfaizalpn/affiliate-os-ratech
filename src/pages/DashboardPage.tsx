import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Coins,
  Link2,
  MousePointerClick,
  Package,
  Percent,
  ReceiptText,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatCompactIDR, formatDateID, formatIDR, formatNumber, formatPercent } from '../lib/format';

export const DashboardPage: React.FC = () => {
  const { state, roleScope, activeAffiliate, activeBrand, getBrand, getProduct, getAffiliate } = useStore();
  const navigate = useNavigate();

  const scopedTransactions = useMemo(() => {
    if (roleScope === 'affiliate') return state.transactions.filter((t) => t.affiliateId === activeAffiliate.id);
    if (roleScope === 'brand') return state.transactions.filter((t) => t.brandId === activeBrand.id);
    return state.transactions;
  }, [state.transactions, roleScope, activeAffiliate.id, activeBrand.id]);

  const scopedCommissions = useMemo(() => {
    if (roleScope === 'affiliate') return state.commissions.filter((c) => c.affiliateId === activeAffiliate.id);
    if (roleScope === 'brand') return state.commissions.filter((c) => c.brandId === activeBrand.id);
    return state.commissions;
  }, [state.commissions, roleScope, activeAffiliate.id, activeBrand.id]);

  const scopedLinks = useMemo(() => {
    if (roleScope === 'affiliate') return state.links.filter((l) => l.affiliateId === activeAffiliate.id);
    if (roleScope === 'brand') return state.links.filter((l) => l.brandId === activeBrand.id);
    return state.links;
  }, [state.links, roleScope, activeAffiliate.id, activeBrand.id]);

  const metrics = useMemo(() => {
    const completed = scopedTransactions.filter((t) => t.status === 'Completed');
    const revenue = completed.reduce((s, t) => s + t.grossAmount, 0);
    const grossCommission = scopedCommissions
      .filter((c) => c.status !== 'Clawback')
      .reduce((s, c) => s + c.amount, 0);
    const clawback = scopedCommissions
      .filter((c) => c.status === 'Clawback')
      .reduce((s, c) => s + Math.abs(c.amount), 0);
    const approvedReady = scopedCommissions
      .filter((c) => c.status === 'Approved' && c.amount > 0)
      .reduce((s, c) => s + c.amount, 0);
    const clicks = scopedLinks.reduce((s, l) => s + l.clicks, 0);
    const convCount = scopedLinks.reduce((s, l) => s + l.conversions, 0);
    const cvr = clicks > 0 ? (convCount / clicks) * 100 : 0;
    const flagged = scopedLinks.filter((l) => l.fraudStatus === 'Flagged').length;
    const avgRate = revenue > 0 ? (grossCommission / revenue) * 100 : 0;
    return {
      revenue,
      grossCommission,
      netCommission: grossCommission - clawback,
      approvedReady,
      clicks,
      orders: scopedTransactions.length,
      cvr,
      flagged,
      avgRate,
      clawback,
    };
  }, [scopedTransactions, scopedCommissions, scopedLinks]);

  // Balanced 8 KPI Cards (always 4x2 on desktop, zero orphaned slots)
  const kpis = [
    {
      label: 'Total Revenue (GMV)',
      value: formatCompactIDR(metrics.revenue),
      sub: `${metrics.orders} transaksi tercatat`,
      delta: '+18,4%',
      positive: true,
      icon: TrendingUp,
      accent: 'bg-tech-50 text-tech-600',
    },
    {
      label: 'Komisi Bersih',
      value: formatCompactIDR(metrics.netCommission),
      sub: `Clawback ${formatCompactIDR(metrics.clawback)}`,
      delta: '+14,2%',
      positive: true,
      icon: Coins,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Siap Payout (Approved)',
      value: formatCompactIDR(metrics.approvedReady),
      sub: 'Menunggu batch pencairan',
      delta: 'Ready',
      positive: true,
      icon: Wallet,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Effective Comm. Rate',
      value: formatPercent(metrics.avgRate),
      sub: 'Termasuk boost promo aktif',
      delta: '+1,8%',
      positive: true,
      icon: Percent,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Total Klik First-Party',
      value: formatNumber(metrics.clicks),
      sub: `${scopedLinks.length} tracking link aktif`,
      delta: '+26,1%',
      positive: true,
      icon: MousePointerClick,
      accent: 'bg-navy-950/5 text-navy-900',
    },
    {
      label: 'Conversion Rate (CVR)',
      value: formatPercent(metrics.cvr, 2),
      sub: 'Klik unik → konversi',
      delta: '+0,6%',
      positive: true,
      icon: CheckCircle2,
      accent: 'bg-teal-50 text-teal-600',
    },
    {
      label: roleScope === 'brand' ? 'Kreator Aktif' : 'Brand & Kampanye',
      value:
        roleScope === 'brand'
          ? `${state.passports.filter((p) => p.status === 'Active').length} Kreator`
          : `${state.brands.filter((b) => b.status === 'Active').length} / ${state.campaigns.filter((c) => c.status === 'Active').length}`,
      sub: roleScope === 'brand' ? 'Siap kolaborasi campaign' : 'Brand aktif / kampanye live',
      delta: 'Live',
      positive: true,
      icon: roleScope === 'brand' ? Users : Building2,
      accent: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Fraud Guard Flagged',
      value: `${metrics.flagged} Link`,
      sub: `${state.webhookLogs.filter((w) => w.status === 'Deduplicated').length} webhook deduplicated`,
      delta: metrics.flagged > 0 ? 'Review' : 'Clean',
      positive: metrics.flagged === 0,
      icon: ShieldAlert,
      accent: metrics.flagged > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600',
    },
  ];

  // Dual-area chart series (10 realistic points scaling to current scope)
  const chartData = useMemo(() => {
    const scale = roleScope === 'admin' ? 1 : roleScope === 'brand' ? 0.34 : 0.28;
    const base = [
      { period: '16 Des', revenue: 4_100_000, commission: 615_000 },
      { period: '17 Des', revenue: 5_320_000, commission: 812_000 },
      { period: '18 Des', revenue: 4_780_000, commission: 740_000 },
      { period: '19 Des', revenue: 6_890_000, commission: 1_090_000 },
      { period: '20 Des', revenue: 7_940_000, commission: 1_260_000 },
      { period: '21 Des', revenue: 6_450_000, commission: 1_015_000 },
      { period: '22 Des', revenue: 8_620_000, commission: 1_390_000 },
      { period: '23 Des', revenue: 9_150_000, commission: 1_510_000 },
      { period: '24 Des', revenue: 10_420_000, commission: 1_720_000 },
      { period: '25 Des', revenue: 11_880_000, commission: 1_960_000 },
    ];
    return base.map((p) => ({
      period: p.period,
      revenue: Math.round(p.revenue * scale),
      commission: Math.round(p.commission * scale),
    }));
  }, [roleScope]);

  const topCampaigns = useMemo(
    () => [...state.campaigns].sort((a, b) => b.gmvGenerated - a.gmvGenerated).slice(0, 4),
    [state.campaigns]
  );

  const topProducts = useMemo(
    () => [...state.products].sort((a, b) => b.totalSales * b.price - a.totalSales * a.price).slice(0, 4),
    [state.products]
  );

  return (
    <div>
      <PageHeader
        title={
          roleScope === 'affiliate'
            ? `Dashboard Kreator — ${activeAffiliate.fullName}`
            : roleScope === 'brand'
              ? `Dashboard Brand — ${activeBrand.name}`
              : 'Executive Dashboard'
        }
        subtitle="Pantau performa GMV, komisi, konversi link, dan status Fraud Guard secara menyeluruh."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <>
            <button onClick={() => navigate('/hub')} className="os-btn-secondary">
              <Link2 className="h-4 w-4 text-tech-600" />
              Buka Affiliate Hub
            </button>
            <button onClick={() => navigate('/payouts')} className="os-btn-primary">
              <Wallet className="h-4 w-4" />
              Kelola Payout
            </button>
          </>
        }
      />

      {/* 8 Balanced KPI Cards: 4x2 desktop, 2x4 tablet, 1x8 mobile */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="os-card-hover p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">{k.label}</span>
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${k.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-extrabold tracking-tight text-navy-950 tabular-nums">{k.value}</div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 truncate">{k.sub}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                      k.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {k.delta}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Dual-Area Revenue vs Commission Chart + Leaders */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <div className="os-card p-5 lg:col-span-8 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-bold text-navy-950">Revenue vs Komisi (Dual-Area Trend)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulasi 10 hari terakhir · Scope: <strong className="uppercase text-navy-900">{roleScope}</strong>
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-navy-900">
                <span className="h-2.5 w-2.5 rounded-full bg-tech-600" />
                Revenue (GMV)
              </span>
              <span className="flex items-center gap-1.5 text-navy-900">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Komisi
              </span>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="comGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `${(v / 1_000_000).toFixed(1)}jt`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={54}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatIDR(value),
                    name === 'revenue' ? 'Revenue (GMV)' : 'Komisi',
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 24px -6px rgba(5,13,30,0.12)',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#revGrad)" />
                <Area type="monotone" dataKey="commission" stroke="#10B981" strokeWidth={2.5} fill="url(#comGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Campaign Leaders */}
        <div className="os-card p-5 lg:col-span-4 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-950">Campaign Leaders</h2>
            <button onClick={() => navigate('/campaigns')} className="text-xs font-semibold text-tech-600 hover:text-tech-700 inline-flex items-center gap-0.5">
              Semua <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {topCampaigns.map((c, idx) => {
              const brand = getBrand(c.brandId);
              const pct = Math.min(100, Math.round((c.spent / Math.max(1, c.budget)) * 100));
              return (
                <div key={c.id} className="rounded-xl bg-canvas p-3 border border-slate-200/70">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-navy-950 text-[10px] font-bold text-white tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-navy-950 truncate">{c.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 ml-6">{brand?.name} · {c.commissionRate}% komisi</div>
                    </div>
                    <span className="text-xs font-extrabold text-tech-700 tabular-nums shrink-0">
                      {formatCompactIDR(c.gmvGenerated)}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full bg-tech-600" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Product Leaders + Recent Transactions */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="os-card p-5 lg:col-span-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <Package className="h-4 w-4 text-tech-600" />
              Product Leaders
            </h2>
            <button onClick={() => navigate('/products')} className="text-xs font-semibold text-tech-600 hover:text-tech-700 inline-flex items-center gap-0.5">
              Katalog <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {topProducts.map((p) => {
              const brand = getBrand(p.brandId);
              return (
                <div key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-200/70 p-3 hover:bg-slate-50 transition-colors">
                  <div className={`h-11 w-11 shrink-0 rounded-xl bg-gradient-to-br ${p.imageGradient} flex items-center justify-center text-white text-xs font-extrabold`}>
                    {brand?.logoInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-navy-950 truncate">{p.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {p.totalSales} terjual · <span className="text-emerald-600 font-semibold">{p.commissionRate + p.boostRate}% rate</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-navy-950 tabular-nums">{formatCompactIDR(p.price)}</div>
                    <div className="text-[10px] text-slate-400">★ {p.rating}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="os-card p-5 lg:col-span-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <ReceiptText className="h-4 w-4 text-tech-600" />
              Recent Affiliate Transactions
            </h2>
            <button onClick={() => navigate('/transactions')} className="text-xs font-semibold text-tech-600 hover:text-tech-700 inline-flex items-center gap-0.5">
              Lihat Semua <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3 font-bold">Order</th>
                  <th className="py-2.5 pr-3 font-bold">Brand &amp; Produk</th>
                  <th className="py-2.5 pr-3 font-bold">Affiliate</th>
                  <th className="py-2.5 pr-3 font-bold text-right">GMV</th>
                  <th className="py-2.5 pr-3 font-bold text-right">Komisi</th>
                  <th className="py-2.5 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {scopedTransactions.slice(0, 6).map((t) => {
                  const brand = getBrand(t.brandId);
                  const prod = getProduct(t.productId);
                  const aff = getAffiliate(t.affiliateId);
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3">
                        <div className="font-mono font-semibold text-navy-950">{t.orderCode}</div>
                        <div className="text-[10px] text-slate-400">{t.marketplace} · {formatDateID(t.createdAt)}</div>
                      </td>
                      <td className="py-3 pr-3 max-w-[200px]">
                        <div className="font-semibold text-navy-900 truncate">{prod?.name}</div>
                        <div className="text-[10px] text-slate-500 truncate">{brand?.name}</div>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div className="font-medium text-navy-900">{aff?.fullName}</div>
                        <div className="text-[10px] text-slate-400">{aff?.handle}</div>
                      </td>
                      <td className="py-3 pr-3 text-right font-bold tabular-nums text-navy-950 whitespace-nowrap">
                        {formatIDR(t.grossAmount)}
                      </td>
                      <td className="py-3 pr-3 text-right font-bold tabular-nums text-emerald-600 whitespace-nowrap">
                        {formatIDR(t.commissionAmount)}
                        <div className="text-[10px] text-slate-400 font-medium">{t.commissionRate}%</div>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        <StatusBadge status={t.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
