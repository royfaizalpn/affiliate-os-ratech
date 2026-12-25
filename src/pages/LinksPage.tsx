import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  MousePointerClick,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { copyText, formatNumber, relativeTimeID } from '../lib/format';
import { FraudSeverity, Marketplace } from '../types/schema';

export const LinksPage: React.FC = () => {
  const {
    state,
    getBrand,
    getProduct,
    getAffiliate,
    createLink,
    simulateLinkClick,
    setLinkFraudStatus,
    pushToast,
    activeAffiliate,
  } = useStore();

  const [fraudFilter, setFraudFilter] = useState<'ALL' | FraudSeverity>('ALL');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    productId: state.products[0]?.id || '',
    marketplace: 'Tokopedia' as Marketplace,
    customSlug: '',
  });

  const filtered = state.links.filter((l) => fraudFilter === 'ALL' || l.fraudStatus === fraudFilter);
  const flaggedCount = state.links.filter((l) => l.fraudStatus === 'Flagged').length;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = getProduct(form.productId) || state.products[0];
    const cmp = state.campaigns.find((c) => c.brandId === prod.brandId) || state.campaigns[0];
    createLink({
      affiliateId: activeAffiliate.id,
      brandId: prod.brandId,
      productId: prod.id,
      campaignId: cmp.id,
      marketplace: form.marketplace,
      customSlug: form.customSlug.trim() || undefined,
    });
    setForm({ ...form, customSlug: '' });
    setOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Affiliate Links & Fraud Guard"
        subtitle="First-party click tracking, simulasi trafik organik vs bot burst, serta peninjauan flag Fraud Guard."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={() => setOpen(true)} className="os-btn-primary">
            <Plus className="h-4 w-4" /> Generate Link Baru
          </button>
        }
      />

      {/* Filter pills */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['ALL', 'Clean', 'Watch', 'Flagged'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFraudFilter(f)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors ${
                fraudFilter === f
                  ? 'bg-navy-950 text-white border-navy-950'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {f === 'ALL' ? `Semua (${state.links.length})` : f === 'Flagged' ? `Flagged (${flaggedCount})` : f}
            </button>
          ))}
        </div>
        <div className="text-xs text-slate-500">
          Ambang batas Fraud Guard: <strong className="text-navy-950">{state.settings.fraudThresholds.maxClicksPerMinute} klik/menit</strong>
        </div>
      </div>

      <div className="os-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-3 font-bold">Short Link &amp; ID</th>
                <th className="py-3 px-3 font-bold">Brand / Produk</th>
                <th className="py-3 px-3 font-bold">Kreator</th>
                <th className="py-3 px-3 font-bold text-right">Klik</th>
                <th className="py-3 px-3 font-bold text-right">Konv.</th>
                <th className="py-3 px-3 font-bold">Fraud Guard</th>
                <th className="py-3 px-3 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((l) => {
                const brand = getBrand(l.brandId);
                const prod = getProduct(l.productId);
                const aff = getAffiliate(l.affiliateId);
                return (
                  <tr key={l.id} className={l.fraudStatus === 'Flagged' ? 'bg-rose-50/40' : 'hover:bg-slate-50/70'}>
                    <td className="py-3 px-3 max-w-[205px]">
                      <div className="flex items-center gap-1.5 font-bold text-tech-700 truncate">
                        <span className="truncate">{l.shortUrl.replace('https://', '')}</span>
                        <button
                          onClick={async () => {
                            await copyText(l.shortUrl);
                            pushToast('Link disalin', l.shortUrl);
                          }}
                          className="text-slate-400 hover:text-tech-600 shrink-0"
                          title="Salin short URL"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5 truncate">
                        {l.trackingId} · {l.marketplace} · {relativeTimeID(l.lastClickAt)}
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-[175px]">
                      <div className="font-semibold text-navy-950 truncate">{prod?.name}</div>
                      <div className="text-[10px] text-slate-500 truncate">{brand?.name}</div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-navy-900">{aff?.fullName}</div>
                      <div className="text-[10px] text-slate-400">{aff?.handle}</div>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums whitespace-nowrap">
                      <div className="font-bold text-navy-950">{formatNumber(l.clicks)}</div>
                      <div className="text-[10px] text-slate-500">{formatNumber(l.uniqueClicks)} unik</div>
                    </td>
                    <td className="py-3 px-3 text-right font-bold tabular-nums text-emerald-600">
                      {l.conversions}
                    </td>
                    <td className="py-3 px-3 max-w-[180px]">
                      <StatusBadge status={l.fraudStatus} />
                      {l.fraudReason && (
                        <div className="text-[10px] text-rose-700 mt-1 line-clamp-2 leading-snug" title={l.fraudReason}>{l.fraudReason}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => simulateLinkClick(l.id, 1)}
                          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-bold text-navy-900 hover:bg-tech-50 hover:text-tech-700 inline-flex items-center gap-1"
                          title="Simulasi +1 klik organik"
                        >
                          <MousePointerClick className="h-3 w-3" /> +1
                        </button>
                        <button
                          onClick={() => simulateLinkClick(l.id, 60)}
                          className="rounded-lg border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800 hover:bg-amber-100 inline-flex items-center gap-1"
                          title="Simulasi lonjakan bot 60 klik/menit"
                        >
                          <Zap className="h-3 w-3" /> Burst
                        </button>
                        {l.fraudStatus !== 'Clean' ? (
                          <button
                            onClick={() => setLinkFraudStatus(l.id, 'Clean')}
                            className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                            title="Tandai aman (Clean)"
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setLinkFraudStatus(l.id, 'Flagged', 'Ditandai manual oleh tim Trust & Safety.')}
                            className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                            title="Flag manual"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Generate Tracking Link First-Party">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="os-label">Produk</label>
            <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className="os-input">
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Marketplace</label>
              <select value={form.marketplace} onChange={(e) => setForm({ ...form, marketplace: e.target.value as Marketplace })} className="os-input">
                <option>Tokopedia</option>
                <option>Shopee</option>
                <option>Amazon</option>
                <option>TikTok Shop</option>
                <option>Direct</option>
              </select>
            </div>
            <div>
              <label className="os-label">Custom Slug</label>
              <input value={form.customSlug} onChange={(e) => setForm({ ...form, customSlug: e.target.value })} className="os-input" placeholder="cth: promo-desember" />
            </div>
          </div>
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> Tracking ID first-party &amp; proteksi Fraud Guard aktif otomatis.
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" className="os-btn-primary">Generate Link</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
