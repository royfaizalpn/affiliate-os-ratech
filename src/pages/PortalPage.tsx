import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Building2,
  Car,
  CheckCircle2,
  Flame,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { RatechLogo } from '../components/ui/RatechLogo';
import { DemoBadge } from '../components/ui/Primitives';
import { formatCompactIDR, formatIDR } from '../lib/format';

export const PortalPage: React.FC = () => {
  const navigate = useNavigate();
  const { setRoleScope, state } = useStore();

  const handleEnter = (role: 'affiliate' | 'brand' | 'admin', path: string) => {
    setRoleScope(role);
    navigate(path);
  };

  const totalGmv = state.brands.reduce((s, b) => s + b.totalGmv, 0);
  const settledTotal = state.payoutBatches
    .filter((b) => b.status === 'Settled')
    .reduce((s, b) => s + b.totalAmount, 0);
  const topLeader = [...state.passports].sort((a, b) => b.leaguePoints - a.leaguePoints)[0];

  const tickerItems = [
    ...state.payoutBatches.map((b) => ({
      icon: 'wallet',
      label: `${b.batchCode} · ${b.channel} ${formatIDR(b.totalAmount)}`,
      tag: b.status,
    })),
    ...state.promos
      .filter((p) => p.status === 'Live')
      .map((p) => ({
        icon: 'promo',
        label: `${p.title} · Kode ${p.code}`,
        tag: `+${p.commissionBoost}% Boost`,
      })),
    {
      icon: 'league',
      label: `Car League #1: ${topLeader?.fullName} (${topLeader?.leaguePoints.toLocaleString('id-ID')} pts)`,
      tag: 'LIVE RANK',
    },
  ];

  return (
    <div className="min-h-screen bg-navy-950 text-white flex flex-col">
      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <RatechLogo variant="light" />
            <DemoBadge className="hidden sm:inline-flex bg-amber-400/15 text-amber-200 border-amber-300/30" label="DEMO DATA" />
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => handleEnter('admin', '/')}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              Executive Dashboard
            </button>
            <button
              onClick={() => handleEnter('affiliate', '/hub')}
              className="rounded-xl bg-tech-600 px-3.5 py-2 text-xs font-bold text-white shadow-glow hover:bg-tech-500 transition-colors"
            >
              Masuk Workspace
            </button>
          </div>
        </div>
      </header>

      {/* Live Payout & Activity Ticker */}
      <div className="border-b border-white/10 bg-navy-900/90 overflow-hidden py-2.5">
        <div className="ticker-track flex w-max animate-ticker items-center gap-6 px-4">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <div key={idx} className="flex items-center gap-2 text-xs whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-dot" />
              <span className="text-slate-200 font-medium tabular-nums">{item.label}</span>
              <span className="rounded-full bg-tech-600/25 border border-tech-400/30 px-2 py-0.5 text-[10px] font-bold text-tech-200">
                {item.tag}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative flex-1 hero-grid-bg overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-tech-600/25 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-12 lg:py-20 grid gap-12 lg:grid-cols-12 items-center">
          {/* Left copy + dual entry */}
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-tech-400/30 bg-tech-600/15 px-3.5 py-1.5 text-xs font-semibold text-tech-200">
              <Sparkles className="h-3.5 w-3.5 text-tech-400" />
              Ekosistem Affiliate &amp; Kreator oleh PT Rakasa Teknologi Indonesia
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white">
              Ubah Konten &amp; Link Menjadi{' '}
              <span className="bg-gradient-to-r from-tech-400 via-sky-300 to-white bg-clip-text text-transparent">
                Komisi Terukur Real-Time
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Affiliate OS v4.0 menyatukan <strong className="text-white">Brand terverifikasi</strong>,{' '}
              <strong className="text-white">kreator/clipper ber-Passport</strong>, tracking lintas marketplace
              (Tokopedia, Shopee, Amazon), Fraud Guard, serta pencairan batch DANA/GoPay/Bank dalam satu sistem modern.
            </p>

            {/* Dual Entry Cards */}
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <button
                onClick={() => handleEnter('affiliate', '/hub')}
                className="group text-left rounded-2xl bg-tech-600 p-5 shadow-glow border border-tech-400/50 transition-all duration-200 hover:-translate-y-1 hover:bg-tech-500"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                    <Flame className="h-5 w-5 text-white" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-white/80 transition-transform group-hover:translate-x-1" />
                </div>
                <div className="text-lg font-extrabold text-white">Saya Affiliator</div>
                <p className="mt-1 text-xs text-blue-100 leading-relaxed">
                  Akses Affiliate Hub, Video Studio TikTok/Reels/Threads, Link Picker, Passport &amp; Car League.
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Komisi hingga 20% + Boost
                </div>
              </button>

              <button
                onClick={() => handleEnter('brand', '/brands')}
                className="group text-left rounded-2xl bg-navy-900/90 p-5 border border-white/15 transition-all duration-200 hover:-translate-y-1 hover:border-tech-400/60 hover:bg-navy-800"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-tech-600/20 border border-tech-400/30 text-tech-300">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <div className="text-lg font-extrabold text-white">Saya Brand</div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                  Kelola kampanye, broadcast promo, pantau Fraud Guard, rekonsiliasi webhook &amp; payout batch.
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  Idempotency &amp; Anti-Fraud
                </div>
              </button>
            </div>

            {/* Key stats row */}
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-white/10">
              <div>
                <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-white">{formatCompactIDR(totalGmv)}</div>
                <div className="text-[11px] text-slate-400">Akumulasi GMV (Demo)</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-emerald-400">{formatCompactIDR(settledTotal)}</div>
                <div className="text-[11px] text-slate-400">Batch Settled (Simulasi)</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold tabular-nums text-tech-400">{state.brands.length} Brand</div>
                <div className="text-[11px] text-slate-400">{state.passports.length} Verified Passports</div>
              </div>
            </div>
          </div>

          {/* Right floating proof cards */}
          <div className="lg:col-span-5 relative space-y-4">
            {/* Car League Card */}
            <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-navy-800 border border-amber-400/30 p-5 shadow-float animate-float-slow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/20 text-amber-300">
                    <Car className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">Grand Prize League 2026</div>
                    <div className="text-base font-extrabold text-white">Rank #1 Car League Teaser</div>
                  </div>
                </div>
                <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                  #1 LIVE
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-navy-950/70 p-3 border border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-tech-600 text-xs font-extrabold text-white">
                    {topLeader?.avatarInitials}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1">
                      {topLeader?.fullName}
                      <BadgeCheck className="h-3.5 w-3.5 text-tech-400" />
                    </div>
                    <div className="text-[11px] text-slate-400">{topLeader?.handle}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-extrabold text-amber-300 tabular-nums">
                    {topLeader?.leaguePoints.toLocaleString('id-ID')} pts
                  </div>
                  <div className="text-[10px] text-slate-400">Menuju Unit Grand Prize</div>
                </div>
              </div>
            </div>

            {/* Payout Batch Card */}
            <div className="rounded-2xl bg-white text-navy-950 p-5 shadow-float border border-slate-200 animate-float-delay lg:-ml-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-navy-950">Batch Payout Terakhir</div>
                    <div className="text-[11px] text-slate-500">DANA · GoPay · BCA · Mandiri · BRI</div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  <CheckCircle2 className="h-3 w-3" /> Settled (Demo)
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {['BCA', 'DANA', 'GoPay'].map((ch) => {
                  const found = state.payoutBatches.find((b) => b.channel === ch);
                  return (
                    <div key={ch} className="rounded-xl bg-canvas p-2.5 border border-slate-200/80">
                      <div className="text-[10px] font-bold uppercase text-slate-500">{ch}</div>
                      <div className="text-xs font-extrabold text-navy-950 tabular-nums mt-0.5">
                        {found ? formatCompactIDR(found.totalAmount) : '-'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Verified Passport Card */}
            <div className="rounded-2xl bg-navy-900/95 border border-tech-400/30 p-4 shadow-float flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tech-600/25 text-tech-300">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    Affiliate Passport Verified
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Endorsement brand, badge guild &amp; 1-click export PNG card
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleEnter('affiliate', '/passport')}
                className="shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 transition-colors"
              >
                Lihat
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Commission Highlights & Brand Ecosystem */}
      <section className="bg-white text-navy-950 py-14 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-tech-600 mb-2">
                <TrendingUp className="h-4 w-4" /> Highlight Rate Komisi Brand (DEMO DATA)
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950">
                Brand Lokal &amp; Teknologi Siap Dipromosikan
              </h2>
            </div>
            <button onClick={() => handleEnter('admin', '/brands')} className="os-btn-secondary">
              Jelajahi Semua Brand <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {state.brands.map((brand) => (
              <div key={brand.id} className="os-card-hover p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                      style={{ backgroundColor: brand.accentColor }}
                    >
                      {brand.logoInitials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-navy-950">{brand.name}</div>
                      <div className="text-xs text-slate-500">{brand.category}</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-tech-50 border border-tech-200 px-2.5 py-0.5 text-xs font-extrabold text-tech-700 tabular-nums">
                    {brand.defaultCommissionRate}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{brand.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500">{brand.city}</span>
                  <span className="font-bold text-navy-900 tabular-nums">GMV {formatCompactIDR(brand.totalGmv)}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-canvas border border-slate-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-950 text-white">
                <Zap className="h-5 w-5" />
              </div>
              <div className="text-xs text-slate-600">
                <strong className="text-navy-950">Transparansi Penuh:</strong> Seluruh data, settlement batch, dan webhook di preview ini bersifat <strong className="text-amber-700">DEMO DATA lokal</strong> (tersimpan di browser Anda lewat IndexedDB + localStorage, schemaVersion: 4).
              </div>
            </div>
            <button onClick={() => handleEnter('admin', '/')} className="os-btn-navy shrink-0">
              Buka Executive Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
