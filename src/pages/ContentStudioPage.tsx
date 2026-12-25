import React, { useState } from 'react';
import { Copy, Film, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { copyText, formatDateID } from '../lib/format';
import { ContentBrief, ContentPlatform } from '../types/schema';

export const ContentStudioPage: React.FC = () => {
  const { state, getBrand, getProduct, addContentBrief, updateContentBriefStatus, pushToast } = useStore();
  const [platformFilter, setPlatformFilter] = useState<'ALL' | ContentPlatform>('ALL');
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    brandId: state.brands[0]?.id || '',
    productId: state.products[0]?.id || '',
    platform: 'TikTok' as ContentPlatform,
    hook: '',
    script: '',
    cta: '',
    durationSec: 25,
    tags: '#ratech,#affiliateid',
  });

  const filtered = state.contentBriefs.filter((b) => platformFilter === 'ALL' || b.platform === platformFilter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addContentBrief({
      title: form.title.trim(),
      brandId: form.brandId,
      productId: form.productId,
      platform: form.platform,
      status: 'Draft',
      hook: form.hook.trim() || 'Hook pembuka 3 detik...',
      script: form.script.trim() || 'Scene 1 -> Scene 2 -> CTA',
      cta: form.cta.trim() || 'Cek link bio resmi!',
      durationSec: Number(form.durationSec) || 0,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
    });
    setOpen(false);
    setForm({ ...form, title: '', hook: '', script: '', cta: '' });
  };

  return (
    <div>
      <PageHeader
        title="Content Studio"
        subtitle="Pustaka brief, hook, dan script siap eksekusi lintas TikTok, Instagram, Threads, dan YouTube Shorts."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={() => setOpen(true)} className="os-btn-primary">
            <Plus className="h-4 w-4" /> Buat Brief Baru
          </button>
        }
      />

      <div className="flex flex-wrap gap-2 mb-5">
        {(['ALL', 'TikTok', 'Instagram', 'Threads', 'YouTube Shorts'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPlatformFilter(p)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors ${
              platformFilter === p ? 'bg-navy-950 text-white border-navy-950' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {p === 'ALL' ? `Semua (${state.contentBriefs.length})` : p}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((b) => (
          <div key={b.id} className="os-card-hover p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-tech-50 text-tech-700 px-2.5 py-0.5 text-[10px] font-bold">
                    <Film className="h-3 w-3" /> {b.platform}
                  </span>
                  {b.durationSec > 0 && <span className="text-[11px] text-slate-400 tabular-nums">{b.durationSec}s</span>}
                </div>
                <StatusBadge status={b.status} />
              </div>

              <h3 className="text-base font-bold text-navy-950">{b.title}</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {getBrand(b.brandId)?.name} · {getProduct(b.productId)?.name}
              </p>

              <div className="mt-3 rounded-xl bg-canvas border border-slate-200/70 p-3 text-xs">
                <div className="text-[10px] font-bold uppercase text-tech-700 mb-1">Hook</div>
                <p className="font-semibold text-navy-950">{b.hook}</p>
              </div>
              <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">{b.script}</p>
              <div className="mt-2 text-xs text-navy-900">
                <strong>CTA:</strong> {b.cta}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {b.tags.map((tag) => (
                  <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['Draft', 'Ready', 'Published'] as ContentBrief['status'][]).map((st) => (
                  <button
                    key={st}
                    onClick={() => updateContentBriefStatus(b.id, st)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold border transition-colors ${
                      b.status === st
                        ? 'bg-navy-950 text-white border-navy-950'
                        : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">{formatDateID(b.updatedAt)}</span>
                <button
                  onClick={async () => {
                    await copyText(`${b.hook}\n\n${b.script}\n\nCTA: ${b.cta}\n${b.tags.join(' ')}`);
                    pushToast('Script disalin', b.title);
                  }}
                  className="os-btn-secondary py-1 px-2.5 text-[11px]"
                >
                  <Copy className="h-3 w-3" /> Salin
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Buat Content Brief Baru" size="lg">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="os-label">Judul Brief</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="os-input" placeholder="cth: Review Jujur Svara AirMic Duo di Cafe" />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="os-label">Platform</label>
              <select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value as ContentPlatform })} className="os-input">
                <option>TikTok</option>
                <option>Instagram</option>
                <option>Threads</option>
                <option>YouTube Shorts</option>
              </select>
            </div>
            <div>
              <label className="os-label">Brand</label>
              <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="os-input">
                {state.brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="os-label">Durasi (detik)</label>
              <input type="number" value={form.durationSec} onChange={(e) => setForm({ ...form, durationSec: Number(e.target.value) })} className="os-input" />
            </div>
          </div>
          <div>
            <label className="os-label">Hook</label>
            <input value={form.hook} onChange={(e) => setForm({ ...form, hook: e.target.value })} className="os-input" />
          </div>
          <div>
            <label className="os-label">Script / Storyboard</label>
            <textarea rows={3} value={form.script} onChange={(e) => setForm({ ...form, script: e.target.value })} className="os-input" />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">CTA</label>
              <input value={form.cta} onChange={(e) => setForm({ ...form, cta: e.target.value })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Hashtags (pisahkan koma)</label>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="os-input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" className="os-btn-primary">Simpan Brief</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
