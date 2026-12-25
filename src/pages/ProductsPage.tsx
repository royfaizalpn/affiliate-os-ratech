import React, { useState } from 'react';
import { Link2, Plus, Search, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatIDR } from '../lib/format';
import { Marketplace } from '../types/schema';

export const ProductsPage: React.FC = () => {
  const { state, getBrand, addProduct, createLink, activeAffiliate } = useStore();
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [open, setOpen] = useState(false);

  const [form, setForm] = useState({
    brandId: state.brands[0]?.id || '',
    sku: '',
    name: '',
    category: 'Hardware',
    price: 500_000,
    commissionRate: 12,
    boostRate: 2,
    primaryUrl: '',
  });

  const filtered = state.products.filter((p) => {
    const matchBrand = brandFilter === 'ALL' || p.brandId === brandFilter;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    return matchBrand && matchSearch;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addProduct({
      ...form,
      sku: form.sku.trim().toUpperCase() || `SKU-${Date.now().toString().slice(-4)}`,
      name: form.name.trim(),
      stockStatus: 'In Stock',
      marketplaces: ['Tokopedia', 'Shopee'],
      primaryUrl: form.primaryUrl.trim() || 'https://tokopedia.com',
      rating: 4.9,
      imageGradient: 'from-navy-950 via-navy-900 to-tech-600',
    });
    setForm({ brandId: state.brands[0]?.id || '', sku: '', name: '', category: 'Hardware', price: 500_000, commissionRate: 12, boostRate: 2, primaryUrl: '' });
    setOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Products Catalog"
        subtitle="Daftar produk dari seluruh Brand dengan rincian komisi dasar, promo boost, dan pembuatan link instan."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={() => setOpen(true)} className="os-btn-primary">
            <Plus className="h-4 w-4" /> Tambah Produk
          </button>
        }
      />

      <div className="mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau SKU produk..." className="os-input pl-9" />
        </div>
        <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} className="os-input sm:w-64">
          <option value="ALL">Semua Brand</option>
          {state.brands.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((p) => {
          const brand = getBrand(p.brandId);
          const effectiveRate = p.commissionRate + p.boostRate;
          const estComm = Math.round((p.price * effectiveRate) / 100);
          return (
            <div key={p.id} className="os-card-hover overflow-hidden flex flex-col">
              <div className={`h-36 bg-gradient-to-br ${p.imageGradient} p-4 flex flex-col justify-between text-white`}>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-black/30 backdrop-blur px-2.5 py-0.5 text-[10px] font-mono font-bold">
                    {p.sku}
                  </span>
                  <span className="rounded-full bg-white text-navy-950 px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums">
                    {effectiveRate}% Komisi
                  </span>
                </div>
                <div>
                  <div className="text-[11px] text-white/80 font-semibold">{brand?.name}</div>
                  <div className="text-base font-extrabold line-clamp-1">{p.category}</div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h3 className="text-sm font-bold text-navy-950 leading-snug">{p.name}</h3>
                    <StatusBadge status={p.stockStatus} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {p.rating}
                    </span>
                    <span>{p.totalSales} terjual</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {p.marketplaces.map((mp) => (
                      <span key={mp} className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {mp}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">Harga</span>
                      <span className="text-base font-extrabold text-navy-950 tabular-nums">{formatIDR(p.price)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-emerald-600 block">Est. Komisi/Unit</span>
                      <span className="text-sm font-extrabold text-emerald-600 tabular-nums">{formatIDR(estComm)}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const cmp = state.campaigns.find((c) => c.brandId === p.brandId) || state.campaigns[0];
                      createLink({
                        affiliateId: activeAffiliate.id,
                        brandId: p.brandId,
                        productId: p.id,
                        campaignId: cmp.id,
                        marketplace: (p.marketplaces[0] || 'Tokopedia') as Marketplace,
                        shareQueued: true,
                      });
                    }}
                    className="os-btn-secondary w-full py-2 text-xs"
                  >
                    <Link2 className="h-3.5 w-3.5 text-tech-600" /> Buat Tracking Link
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Produk Baru">
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="os-label">Brand</label>
            <select value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })} className="os-input">
              {state.brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">SKU</label>
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="os-input font-mono" placeholder="RT-NEW-01" />
            </div>
            <div>
              <label className="os-label">Kategori</label>
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="os-input" />
            </div>
          </div>
          <div>
            <label className="os-label">Nama Produk</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="os-input" placeholder="cth: RATECH Smart Sensor Hub" />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="os-label">Harga (IDR)</label>
              <input type="number" min={10000} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Komisi (%)</label>
              <input type="number" min={1} max={50} value={form.commissionRate} onChange={(e) => setForm({ ...form, commissionRate: Number(e.target.value) })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Boost (%)</label>
              <input type="number" min={0} max={25} value={form.boostRate} onChange={(e) => setForm({ ...form, boostRate: Number(e.target.value) })} className="os-input" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" className="os-btn-primary">Simpan Produk</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
