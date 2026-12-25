import React, { useState } from 'react';
import { Calendar, Pause, Play, Plus, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatCompactIDR, formatDateID, formatIDR } from '../lib/format';

export const CampaignsPage: React.FC = () => {
  const { state, getBrand, addCampaign, toggleCampaignStatus } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    brandId: state.brands[0]?.id || '',
    name: '',
    objective: 'Conversion' as const,
    commissionRate: 15,
    bonusPool: 10_000_000,
    budget: 30_000_000,
    endDate: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addCampaign({
      brandId: form.brandId,
      name: form.name.trim(),
      objective: form.objective,
      status: 'Active',
      commissionRate: form.commissionRate,
      bonusPool: form.bonusPool,
      budget: form.budget,
      startDate: new Date().toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      featuredProductIds: [],
    });
    setForm({ brandId: state.brands[0]?.id || '', name: '', objective: 'Conversion', commissionRate: 15, bonusPool: 10_000_000, budget: 30_000_000, endDate: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10) });
    setOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Campaigns"
        subtitle="Kelola kampanye komisi, alokasi budget, bonus pool kreator, dan capaian GMV tiap Brand."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={() => setOpen(true)} className="os-btn-primary">
            <Plus className="h-4 w-4" /> Buat Kampanye
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {state.campaigns.map((c) => {
          const brand = getBrand(c.brandId);
          const pct = Math.min(100, Math.round((c.spent / Math.max(1, c.budget)) * 100));
          return (
            <div key={c.id} className="os-card-hover p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white"
                      style={{ backgroundColor: brand?.accentColor || '#2563EB' }}
                    >
                      {brand?.logoInitials || 'BR'}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-500">{brand?.name} · {c.objective}</div>
                      <h3 className="text-base font-bold text-navy-950 truncate">{c.name}</h3>
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-xl bg-canvas p-2.5 border border-slate-200/70">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Rate</div>
                    <div className="text-sm font-extrabold text-tech-700 tabular-nums mt-0.5">{c.commissionRate}%</div>
                  </div>
                  <div className="rounded-xl bg-canvas p-2.5 border border-slate-200/70">
                    <div className="text-[10px] font-bold uppercase text-slate-400">GMV</div>
                    <div className="text-sm font-extrabold text-navy-950 tabular-nums mt-0.5">{formatCompactIDR(c.gmvGenerated)}</div>
                  </div>
                  <div className="rounded-xl bg-canvas p-2.5 border border-slate-200/70">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Bonus Pool</div>
                    <div className="text-sm font-extrabold text-emerald-600 tabular-nums mt-0.5">{formatCompactIDR(c.bonusPool)}</div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-500 font-medium">Penyerapan Budget</span>
                    <span className="font-bold text-navy-950 tabular-nums">
                      {formatIDR(c.spent)} / {formatIDR(c.budget)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full bg-gradient-to-r from-tech-600 to-sky-400" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {c.activeAffiliates} kreator</span>
                  <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> s/d {formatDateID(c.endDate)}</span>
                </div>
                <button
                  onClick={() => toggleCampaignStatus(c.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-semibold text-navy-900 hover:bg-slate-50"
                >
                  {c.status === 'Active' ? <><Pause className="h-3 w-3" /> Jeda</> : <><Play className="h-3 w-3" /> Aktifkan</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Buat Kampanye Baru">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <div>
            <label className="os-label">Brand</label>
            <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="os-input">
              {state.brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="os-label">Nama Kampanye</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="os-input" placeholder="cth: Year-End Creator Sprint" />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Objective</label>
              <select value={form.objective} onChange={(e) => setForm({ ...form, objective: e.target.value as typeof form.objective })} className="os-input">
                <option>Conversion</option>
                <option>Launch</option>
                <option>Seasonal</option>
                <option>Retention</option>
              </select>
            </div>
            <div>
              <label className="os-label">Komisi (%)</label>
              <input type="number" min={1} max={50} value={form.commissionRate} onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })} className="os-input" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="os-label">Budget (IDR)</label>
              <input type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Bonus Pool (IDR)</label>
              <input type="number" value={form.bonusPool} onChange={(e) => setForm({ ...form, bonusPool: Number(e.target.value) })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Berakhir</label>
              <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="os-input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" className="os-btn-primary">Luncurkan Kampanye</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
