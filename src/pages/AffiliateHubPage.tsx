import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Car,
  CheckCircle2,
  Circle,
  Copy,
  Film,
  Instagram,
  Link2,
  Plus,
  Share2,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader } from '../components/ui/Primitives';
import { Marketplace } from '../types/schema';
import { copyText, formatIDR } from '../lib/format';

type StudioChannel = 'TikTok' | 'Instagram' | 'Threads';

export const AffiliateHubPage: React.FC = () => {
  const {
    state,
    activeAffiliate,
    createLink,
    toggleLinkShareQueue,
    toggleHubTask,
    addHubTask,
    updatePassportGoal,
    pushToast,
    getBrand,
    getProduct,
  } = useStore();

  const [studioChannel, setStudioChannel] = useState<StudioChannel>('TikTok');
  const [selectedProductId, setSelectedProductId] = useState(state.products[0]?.id || '');
  const [selectedMarketplace, setSelectedMarketplace] = useState<Marketplace>('Tokopedia');
  const [customSlug, setCustomSlug] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(activeAffiliate.monthlyGoal));

  const selectedProduct = getProduct(selectedProductId) || state.products[0];
  const selectedBrand = getBrand(selectedProduct?.brandId || '');

  const storyboardByChannel = useMemo<Record<StudioChannel, { aspect: string; duration: string; hook: string; script: string[]; cta: string }>>(() => {
    const pName = selectedProduct?.name || 'RATECH Pulse 4G';
    const bName = selectedBrand?.name || 'RATECH Telemetry Store';
    const comm = (selectedProduct?.commissionRate || 15) + (selectedProduct?.boostRate || 3);
    return {
      TikTok: {
        aspect: '9:16 Vertical',
        duration: '26 detik',
        hook: `"Baru tahu ${pName} bikin kerjaan & hemat biaya jauh lebih masuk akal! Cek tes aslinya:"`,
        script: [
          `0–3s (Hook): Shot masalah utama + teks besar "${bName} Worth It?"`,
          `3–12s (Demo): Close-up pemakaian ${pName} dalam skenario nyata.`,
          `12–21s (Bukti): Tampilkan angka penghematan / hasil test lapangan.`,
          `21–26s (CTA): Arahkan ke keranjang / link bio tracking resmi (komisi demo ${comm}%).`,
        ],
        cta: `Tap link resmi go.ratech.id di bio sebelum promo boost ${bName} berakhir!`,
      },
      Instagram: {
        aspect: '9:16 Reels',
        duration: '22 detik',
        hook: `"3 alasan kenapa ${pName} dari ${bName} jadi rekomendasi utama minggu ini."`,
        script: [
          `0–4s (Visual Hook): Transisi estetik unboxing ${pName}.`,
          `4–11s (Point 1–2): Highlight fitur unggulan + caption singkat kontras tinggi.`,
          `11–18s (Point 3): Rating ${selectedProduct?.rating || 4.9}/5 & harga ${formatIDR(selectedProduct?.price || 0)}.`,
          `18–22s (CTA): Komen "LINK" atau cek highlight bio.`,
        ],
        cta: `Simpan Reels ini & komen "INFO" biar langsung terkirim link tracking resminya!`,
      },
      Threads: {
        aspect: 'Text Carousel',
        duration: '4 Post',
        hook: `Review jujur setelah pakai ${pName} dari ${bName} — worth it atau cuma hype? Ini breakdown singkatnya:`,
        script: [
          `Post 1: Hook opini jujur + harga ${formatIDR(selectedProduct?.price || 0)}.`,
          `Post 2: Kelebihan paling kerasa & siapa yang paling cocok pakai.`,
          `Post 3: 1 hal yang perlu diperhatikan sebelum checkout di ${selectedMarketplace}.`,
          `Post 4: Link resmi tracking + pengingat kode promo aktif.`,
        ],
        cta: `Kalau butuh link resminya di ${selectedMarketplace}, sudah aku pin di reply pertama ya.`,
      },
    };
  }, [selectedProduct, selectedBrand, selectedMarketplace]);

  const activeStoryboard = storyboardByChannel[studioChannel];

  const handleCopy = async (text: string, label: string) => {
    const ok = await copyText(text);
    pushToast(ok ? `${label} disalin` : 'Gagal menyalin', label, ok ? 'success' : 'error');
  };

  const handlePickLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    const cmp = state.campaigns.find((c) => c.brandId === selectedProduct.brandId) || state.campaigns[0];
    createLink({
      affiliateId: activeAffiliate.id,
      brandId: selectedProduct.brandId,
      productId: selectedProduct.id,
      campaignId: cmp.id,
      marketplace: selectedMarketplace,
      customSlug: customSlug.trim() || undefined,
      shareQueued: true,
    });
    setCustomSlug('');
  };

  const shareQueue = state.links.filter((l) => l.shareQueued);
  const goalPct = Math.min(100, Math.round((activeAffiliate.monthlyRevenue / Math.max(1, activeAffiliate.monthlyGoal)) * 100));
  const leaderboard = [...state.passports].sort((a, b) => b.leaguePoints - a.leaguePoints);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addHubTask({ title: newTaskTitle.trim(), dueLabel: 'Minggu ini', priority: 'Medium', category: 'Content' });
    setNewTaskTitle('');
  };

  return (
    <div>
      <PageHeader
        title="Affiliate Hub"
        subtitle="Pusat produksi konten TikTok/Instagram/Threads, Link Picker multi-marketplace, target komisi, dan Car League."
        badge={<DemoBadge label="DEMO DATA" />}
      />

      {/* Top Row: Video Studio + Monthly Goal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        {/* Video Studio Storyboard & Canvas Preview */}
        <section className="os-card p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
                <Film className="h-4 w-4 text-tech-600" />
                Video Studio Storyboard &amp; Canvas Preview
              </h2>
              <p className="text-xs text-slate-500">Pilih platform dan produk untuk menyalin hook &amp; script siap rekam.</p>
            </div>
            <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200">
              {(['TikTok', 'Instagram', 'Threads'] as StudioChannel[]).map((ch) => (
                <button
                  key={ch}
                  onClick={() => setStudioChannel(ch)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    studioChannel === ch ? 'bg-navy-950 text-white shadow-sm' : 'text-slate-600 hover:text-navy-950'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-12 gap-5 items-start">
            {/* Live vertical canvas preview */}
            <div className="md:col-span-5">
              <div
                className={`relative mx-auto w-full max-w-[260px] rounded-[28px] border-[6px] border-navy-950 bg-gradient-to-br ${selectedProduct?.imageGradient || 'from-navy-950 to-tech-600'} p-4 text-white shadow-float flex flex-col justify-between ${
                  studioChannel === 'Threads' ? 'min-h-[300px]' : 'aspect-[9/14]'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="rounded-full bg-black/35 backdrop-blur px-2.5 py-1 flex items-center gap-1">
                    {studioChannel === 'Instagram' && <Instagram className="h-3 w-3" />}
                    {studioChannel} · {activeStoryboard.duration}
                  </span>
                  <span className="rounded-full bg-amber-400/90 text-navy-950 px-2 py-0.5">
                    +{(selectedProduct?.commissionRate || 0) + (selectedProduct?.boostRate || 0)}%
                  </span>
                </div>

                <div className="my-4 space-y-2">
                  <div className="inline-block rounded-lg bg-white/15 backdrop-blur px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider">
                    {selectedBrand?.name}
                  </div>
                  <div className="text-sm font-extrabold leading-snug drop-shadow">
                    {activeStoryboard.hook}
                  </div>
                  <div className="text-[11px] text-white/85 line-clamp-2">
                    {selectedProduct?.name} · {formatIDR(selectedProduct?.price || 0)}
                  </div>
                </div>

                <div className="rounded-xl bg-white/95 text-navy-950 p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[9px] font-bold uppercase text-tech-600">{activeStoryboard.aspect}</div>
                    <div className="text-[10px] font-semibold truncate">{selectedMarketplace} Official Link</div>
                  </div>
                  <span className="rounded-lg bg-tech-600 px-2 py-1 text-[10px] font-bold text-white shrink-0">
                    CTA
                  </span>
                </div>
              </div>
            </div>

            {/* Script & Copy controls */}
            <div className="md:col-span-7 space-y-4">
              <div>
                <label className="os-label">Produk Target</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="os-input"
                >
                  {state.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.commissionRate + p.boostRate}% efektif)
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl bg-canvas border border-slate-200/80 p-3.5">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tech-700">Hook Pembuka</span>
                  <button
                    onClick={() => handleCopy(activeStoryboard.hook, 'Hook')}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-tech-600 hover:text-tech-800"
                  >
                    <Copy className="h-3.5 w-3.5" /> Salin Hook
                  </button>
                </div>
                <p className="text-xs font-semibold text-navy-950 leading-relaxed">{activeStoryboard.hook}</p>
              </div>

              <div className="rounded-xl bg-canvas border border-slate-200/80 p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Storyboard &amp; Script</span>
                  <button
                    onClick={() =>
                      handleCopy(
                        `${activeStoryboard.hook}\n\n${activeStoryboard.script.join('\n')}\n\nCTA: ${activeStoryboard.cta}`,
                        'Full Script'
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-tech-600 hover:text-tech-800"
                  >
                    <Copy className="h-3.5 w-3.5" /> Salin Semua Script
                  </button>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {activeStoryboard.script.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-tech-100 text-[9px] font-bold text-tech-700 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 pt-2.5 border-t border-slate-200 text-[11px] text-navy-900">
                  <strong>CTA:</strong> {activeStoryboard.cta}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Monthly Income Goal Tracker + Task Reminders */}
        <section className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-navy-950 text-white p-5 shadow-card border border-navy-800">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-tech-400">
                  <Target className="h-3.5 w-3.5" /> Target Komisi Bulanan
                </div>
                <div className="text-2xl font-extrabold tabular-nums mt-1">
                  {formatIDR(activeAffiliate.monthlyRevenue)}
                </div>
                <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
                  dari target {formatIDR(activeAffiliate.monthlyGoal)}
                </div>
              </div>
              <button
                onClick={() => {
                  setGoalDraft(String(activeAffiliate.monthlyGoal));
                  setEditingGoal(!editingGoal);
                }}
                className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold hover:bg-white/20"
              >
                {editingGoal ? 'Tutup' : 'Ubah'}
              </button>
            </div>

            {editingGoal && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const val = Number(goalDraft.replace(/[^0-9]/g, ''));
                  if (val > 0) updatePassportGoal(activeAffiliate.id, val);
                  setEditingGoal(false);
                }}
                className="mb-3 flex gap-2"
              >
                <input
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-full rounded-lg bg-navy-900 border border-white/15 px-3 py-1.5 text-xs text-white focus:border-tech-400 focus:outline-none"
                  placeholder="Nominal target (IDR)"
                />
                <button type="submit" className="rounded-lg bg-tech-600 px-3 py-1.5 text-xs font-bold hover:bg-tech-500">
                  Simpan
                </button>
              </form>
            )}

            <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-tech-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-400 tabular-nums">{goalPct}% tercapai</span>
              <span className="text-slate-400 tabular-nums">
                Sisa {formatIDR(Math.max(0, activeAffiliate.monthlyGoal - activeAffiliate.monthlyRevenue))}
              </span>
            </div>
          </div>

          <div className="os-card p-5">
            <h3 className="text-sm font-bold text-navy-950 mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-tech-600" />
              Pengingat Tugas Kreator
            </h3>
            <form onSubmit={handleAddTask} className="flex gap-2 mb-3">
              <input
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Tambah tugas baru..."
                className="os-input py-1.5 text-xs"
              />
              <button type="submit" className="os-btn-primary px-3 py-1.5 shrink-0">
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {state.hubTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => toggleHubTask(t.id)}
                  className="w-full text-left flex items-start gap-2.5 rounded-xl border border-slate-200/80 p-2.5 hover:bg-slate-50 transition-colors"
                >
                  {t.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-300 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className={`text-xs font-semibold ${t.done ? 'line-through text-slate-400' : 'text-navy-950'}`}>
                      {t.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {t.dueLabel} · {t.category}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Row: Marketplace Link Picker + Grand Prize Car League */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="os-card p-5 lg:col-span-6">
          <h2 className="text-base font-bold text-navy-950 flex items-center gap-2 mb-1">
            <Link2 className="h-4 w-4 text-tech-600" />
            Marketplace Link Picker &amp; Share Queue
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Generate tracking ID first-party untuk Amazon, Tokopedia, Shopee, TikTok Shop, atau Direct.
          </p>

          <form onSubmit={handlePickLink} className="space-y-3 mb-5">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="os-label">Marketplace</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Tokopedia', 'Shopee', 'Amazon'] as Marketplace[]).map((mp) => (
                    <button
                      type="button"
                      key={mp}
                      onClick={() => setSelectedMarketplace(mp)}
                      className={`rounded-xl border py-2 text-xs font-bold transition-all ${
                        selectedMarketplace === mp
                          ? 'border-tech-600 bg-tech-50 text-tech-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mp}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="os-label">Custom Slug (opsional)</label>
                <input
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value)}
                  placeholder="cth: promo-pulse-nadia"
                  className="os-input py-2 text-xs"
                />
              </div>
            </div>
            <button type="submit" className="os-btn-primary w-full">
              <Share2 className="h-4 w-4" />
              Buat Tracking ID &amp; Masukkan Share Queue
            </button>
          </form>

          <div className="border-t border-slate-100 pt-4">
            <div className="text-xs font-bold text-navy-950 mb-2.5 flex items-center justify-between">
              <span>Share Queue Aktif</span>
              <span className="rounded-full bg-tech-50 px-2 py-0.5 text-[10px] font-bold text-tech-700 tabular-nums">
                {shareQueue.length} link
              </span>
            </div>
            <div className="space-y-2">
              {shareQueue.slice(0, 4).map((l) => (
                <div key={l.id} className="flex items-center justify-between gap-2 rounded-xl bg-canvas border border-slate-200/70 p-2.5">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-navy-950 truncate">{l.shortUrl}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {l.trackingId} · {l.marketplace}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleCopy(l.shortUrl, 'Link')}
                      className="rounded-lg bg-white border border-slate-200 p-1.5 text-slate-600 hover:text-tech-600"
                      title="Salin link"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => toggleLinkShareQueue(l.id)}
                      className="rounded-lg bg-white border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:text-rose-600"
                    >
                      Lepas
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Rank #1 Grand Prize Car League Leaderboard */}
        <section className="os-card p-5 lg:col-span-6">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Rank #1 Grand Prize Car League
              </h2>
              <p className="text-xs text-slate-500">Klasemen musim Q4 2026 berdasarkan poin GMV &amp; Trust Score (Demo).</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800">
              <Car className="h-3.5 w-3.5" /> Grand Prize
            </div>
          </div>

          <div className="space-y-2.5">
            {leaderboard.map((aff, idx) => {
              const rank = idx + 1;
              const isMe = aff.id === activeAffiliate.id;
              return (
                <div
                  key={aff.id}
                  className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${
                    rank === 1
                      ? 'bg-gradient-to-r from-amber-50 via-white to-white border-amber-300'
                      : isMe
                        ? 'bg-tech-50/70 border-tech-300'
                        : 'bg-white border-slate-200/80'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tabular-nums ${
                      rank === 1
                        ? 'bg-amber-400 text-navy-950'
                        : rank === 2
                          ? 'bg-slate-200 text-navy-950'
                          : rank === 3
                            ? 'bg-orange-200 text-orange-950'
                            : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    #{rank}
                  </div>
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={{ backgroundColor: aff.avatarColor }}
                  >
                    {aff.avatarInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-navy-950 flex items-center gap-1 truncate">
                      {aff.fullName}
                      {aff.verified && <BadgeCheck className="h-3.5 w-3.5 text-tech-600 shrink-0" />}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {aff.city} · Trust {aff.trustScore}/100
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-extrabold text-navy-950 tabular-nums">
                      {aff.leaguePoints.toLocaleString('id-ID')} pts
                    </div>
                    <div className="text-[10px] text-emerald-600 font-semibold tabular-nums">
                      {formatIDR(aff.monthlyRevenue)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
