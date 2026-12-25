import React, { useState } from 'react';
import { Building2, Globe, Mail, Megaphone, Plus, Power, Search, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatCompactIDR, formatDateID } from '../lib/format';

export const BrandsPage: React.FC = () => {
  const { state, addBrand, toggleBrandStatus, addPromo, getBrand } = useStore();
  const [search, setSearch] = useState('');
  const [brandModal, setBrandModal] = useState(false);
  const [promoModal, setPromoModal] = useState(false);

  const [brandForm, setBrandForm] = useState({
    name: '',
    category: 'Tech & Electronics',
    city: 'Jakarta',
    contactEmail: '',
    website: '',
    defaultCommissionRate: 12,
    tier: 'Verified' as const,
    description: '',
    accentColor: '#2563EB',
  });

  const [promoForm, setPromoForm] = useState({
    brandId: state.brands[0]?.id || '',
    title: '',
    code: '',
    commissionBoost: 3,
    expiresAt: new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10),
    audience: 'All Affiliates' as const,
    status: 'Live' as const,
    message: '',
  });

  const filteredBrands = state.brands.filter(
    (b) =>
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.category.toLowerCase().includes(search.toLowerCase()) ||
      b.city.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandForm.name.trim()) return;
    const initials = brandForm.name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    addBrand({
      ...brandForm,
      name: brandForm.name.trim(),
      contactEmail: brandForm.contactEmail.trim() || 'partner@brand.id',
      website: brandForm.website.trim() || 'https://ratech.co.id',
      logoInitials: initials,
      status: 'Active',
    });
    setBrandForm({
      name: '',
      category: 'Tech & Electronics',
      city: 'Jakarta',
      contactEmail: '',
      website: '',
      defaultCommissionRate: 12,
      tier: 'Verified',
      description: '',
      accentColor: '#2563EB',
    });
    setBrandModal(false);
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoForm.title.trim() || !promoForm.code.trim()) return;
    addPromo({
      ...promoForm,
      code: promoForm.code.trim().toUpperCase(),
      expiresAt: new Date(promoForm.expiresAt).toISOString(),
      message: promoForm.message.trim() || `Gunakan kode ${promoForm.code.toUpperCase()} untuk boost komisi.`,
    });
    setPromoForm({
      brandId: state.brands[0]?.id || '',
      title: '',
      code: '',
      commissionBoost: 3,
      expiresAt: new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10),
      audience: 'All Affiliates',
      status: 'Live',
      message: '',
    });
    setPromoModal(false);
  };

  return (
    <div>
      <PageHeader
        title="Brands & Promos"
        subtitle="Direktori Brand resmi (menggantikan label legacy) dan Promo Broadcast Center dengan boost komisi."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <>
            <button onClick={() => setPromoModal(true)} className="os-btn-secondary">
              <Megaphone className="h-4 w-4 text-tech-600" />
              Broadcast Promo
            </button>
            <button onClick={() => setBrandModal(true)} className="os-btn-primary">
              <Plus className="h-4 w-4" />
              Tambah Brand
            </button>
          </>
        }
      />

      {/* Search */}
      <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari brand, kategori, atau kota..."
            className="os-input pl-9"
          />
        </div>
        <div className="text-xs text-slate-500">
          Menampilkan <strong className="text-navy-950">{filteredBrands.length}</strong> brand terdaftar
        </div>
      </div>

      {/* Brand Directory Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-8">
        {filteredBrands.map((b) => (
          <div key={b.id} className="os-card-hover p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white"
                    style={{ backgroundColor: b.accentColor }}
                  >
                    {b.logoInitials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-navy-950 truncate">{b.name}</h3>
                    <p className="text-xs text-slate-500 truncate">{b.category}</p>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <p className="mt-3 text-xs text-slate-600 leading-relaxed line-clamp-2">{b.description}</p>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" /> {b.city}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5" /> {b.contactEmail}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Default Rate</span>
                  <span className="font-extrabold text-tech-700 tabular-nums">{b.defaultCommissionRate}%</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Total GMV</span>
                  <span className="font-extrabold text-navy-950 tabular-nums">{formatCompactIDR(b.totalGmv)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={b.website}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-tech-600 hover:bg-slate-50"
                  title="Buka website brand"
                >
                  <Globe className="h-3.5 w-3.5" />
                </a>
                <button
                  onClick={() => toggleBrandStatus(b.id)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-navy-950 hover:bg-slate-50"
                  title="Ubah status aktif/jeda"
                >
                  <Power className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Promo Broadcast Center */}
      <section className="os-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-tech-600" />
              Promo Broadcast Center
            </h2>
            <p className="text-xs text-slate-500">Siarkan judul promo, kode, tanggal kedaluwarsa, dan boost komisi ke jaringan kreator.</p>
          </div>
          <button onClick={() => setPromoModal(true)} className="os-btn-primary py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> Buat Broadcast
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.promos.map((p) => {
            const brand = getBrand(p.brandId);
            return (
              <div key={p.id} className="rounded-2xl border border-slate-200 bg-canvas p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[11px] font-semibold text-slate-500">{brand?.name}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <h3 className="text-sm font-bold text-navy-950">{p.title}</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{p.message}</p>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl bg-white border border-slate-200 px-3 py-2">
                  <div>
                    <span className="text-[9px] font-bold uppercase text-slate-400 block">Kode Promo</span>
                    <span className="font-mono text-xs font-extrabold text-navy-950">{p.code}</span>
                  </div>
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-extrabold text-emerald-700 tabular-nums">
                    +{p.commissionBoost}% Boost
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>Berlaku s/d {formatDateID(p.expiresAt)}</span>
                  <span className="font-semibold text-navy-900">{p.audience}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Add Brand Modal */}
      <Modal open={brandModal} onClose={() => setBrandModal(false)} title="Tambah Brand Baru" subtitle="Label standar v4.0 menggunakan Brand (bukan Merchant).">
        <form onSubmit={handleCreateBrand} className="space-y-3.5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Nama Brand</label>
              <input required value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} className="os-input" placeholder="cth: Garuda Audio ID" />
            </div>
            <div>
              <label className="os-label">Kategori</label>
              <input value={brandForm.category} onChange={(e) => setBrandForm({ ...brandForm, category: e.target.value })} className="os-input" />
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="os-label">Kota</label>
              <input value={brandForm.city} onChange={(e) => setBrandForm({ ...brandForm, city: e.target.value })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Komisi Default (%)</label>
              <input type="number" min={1} max={50} value={brandForm.defaultCommissionRate} onChange={(e) => setBrandForm({ ...brandForm, defaultCommissionRate: Number(e.target.value) })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Warna Aksen</label>
              <input type="color" value={brandForm.accentColor} onChange={(e) => setBrandForm({ ...brandForm, accentColor: e.target.value })} className="os-input h-[42px] p-1" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Email Kontak</label>
              <input type="email" value={brandForm.contactEmail} onChange={(e) => setBrandForm({ ...brandForm, contactEmail: e.target.value })} className="os-input" placeholder="growth@brand.id" />
            </div>
            <div>
              <label className="os-label">Website</label>
              <input value={brandForm.website} onChange={(e) => setBrandForm({ ...brandForm, website: e.target.value })} className="os-input" placeholder="https://brand.id" />
            </div>
          </div>
          <div>
            <label className="os-label">Deskripsi Singkat</label>
            <textarea rows={2} value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} className="os-input" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBrandModal(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" className="os-btn-primary">Simpan Brand</button>
          </div>
        </form>
      </Modal>

      {/* Broadcast Promo Modal */}
      <Modal open={promoModal} onClose={() => setPromoModal(false)} title="Broadcast Promo Baru" subtitle="Notifikasi otomatis dikirim ke pusat notifikasi lokal.">
        <form onSubmit={handleCreatePromo} className="space-y-3.5">
          <div>
            <label className="os-label">Pilih Brand</label>
            <select value={promoForm.brandId} onChange={(e) => setPromoForm({ ...promoForm, brandId: e.target.value })} className="os-input">
              {state.brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="os-label">Judul Promo</label>
            <input required value={promoForm.title} onChange={(e) => setPromoForm({ ...promoForm, title: e.target.value })} className="os-input" placeholder="cth: Flash Weekend Commission Boost" />
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="os-label">Kode Promo</label>
              <input required value={promoForm.code} onChange={(e) => setPromoForm({ ...promoForm, code: e.target.value.toUpperCase() })} className="os-input font-mono" placeholder="BOOST5" />
            </div>
            <div>
              <label className="os-label">Boost (%)</label>
              <input type="number" min={1} max={25} value={promoForm.commissionBoost} onChange={(e) => setPromoForm({ ...promoForm, commissionBoost: Number(e.target.value) })} className="os-input" />
            </div>
            <div>
              <label className="os-label">Kedaluwarsa</label>
              <input type="date" value={promoForm.expiresAt} onChange={(e) => setPromoForm({ ...promoForm, expiresAt: e.target.value })} className="os-input" />
            </div>
          </div>
          <div>
            <label className="os-label">Pesan Broadcast</label>
            <textarea rows={3} value={promoForm.message} onChange={(e) => setPromoForm({ ...promoForm, message: e.target.value })} className="os-input" placeholder="Tuliskan detail promo & ketentuan boost..." />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setPromoModal(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" className="os-btn-primary">Siarkan Promo</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
