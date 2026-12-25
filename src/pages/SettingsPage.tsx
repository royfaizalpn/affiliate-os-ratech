import React, { useRef } from 'react';
import { Database, Download, RotateCcw, Upload } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader } from '../components/ui/Primitives';
import { downloadFile, formatDateTimeID } from '../lib/format';
import { exportStateAsJSON, parseCSV, rowsToCSV } from '../lib/storage';

export const SettingsPage: React.FC = () => {
  const {
    state,
    meta,
    updateSettings,
    importFullState,
    importTransactionsCSV,
    resetDemoData,
    pushToast,
  } = useStore();

  const jsonInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const json = exportStateAsJSON(state);
    downloadFile(`affiliate-os-ratech-v4-backup-${new Date().toISOString().slice(0, 10)}.json`, json, 'application/json');
    pushToast('Backup JSON v4 diunduh', 'Kompatibel penuh dengan schemaVersion: 4.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        importFullState(parsed);
      } catch {
        pushToast('File JSON tidak valid', 'Pastikan format sesuai backup Affiliate OS.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportCSV = () => {
    const csv = rowsToCSV(
      state.transactions.map((t) => ({
        id: t.id,
        orderCode: t.orderCode,
        brandId: t.brandId,
        productId: t.productId,
        campaignId: t.campaignId,
        affiliateId: t.affiliateId,
        marketplace: t.marketplace,
        grossAmount: t.grossAmount,
        commissionRate: t.commissionRate,
        commissionAmount: t.commissionAmount,
        status: t.status,
        buyerRegion: t.buyerRegion,
        idempotencyKey: t.idempotencyKey,
        createdAt: t.createdAt,
      }))
    );
    downloadFile(`affiliate-os-transactions-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8;');
    pushToast('CSV Transaksi diunduh', `${state.transactions.length} baris.`);
  };

  const handleImportCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const rows = parseCSV(String(reader.result));
      if (rows.length === 0) {
        pushToast('CSV kosong / tidak terbaca', 'Pastikan memiliki header dan minimal 1 baris data.', 'warning');
        return;
      }
      importTransactionsCSV(rows);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div>
      <PageHeader
        title="Settings & Data Migration"
        subtitle="Konfigurasi workspace, persistensi IndexedDB + localStorage, backup JSON v4, CSV export/import, dan Reset Demo Data."
        badge={<DemoBadge label={`SCHEMA v${state.schemaVersion}`} />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Workspace settings */}
        <section className="os-card p-5 lg:col-span-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950">Profil Workspace</h2>

          <div>
            <label className="os-label">Nama Workspace</label>
            <input
              value={state.settings.workspaceName}
              onChange={(e) => updateSettings({ workspaceName: e.target.value })}
              className="os-input"
            />
          </div>

          <div>
            <label className="os-label">Entitas Legal</label>
            <input
              value={state.settings.legalEntity}
              onChange={(e) => updateSettings({ legalEntity: e.target.value })}
              className="os-input"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Profil Affiliate Aktif</label>
              <select
                value={state.settings.activeAffiliateId}
                onChange={(e) => updateSettings({ activeAffiliateId: e.target.value })}
                className="os-input"
              >
                {state.passports.map((p) => (
                  <option key={p.id} value={p.id}>{p.fullName} ({p.handle})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="os-label">Brand Aktif (Scope Brand)</label>
              <select
                value={state.settings.activeBrandId}
                onChange={(e) => updateSettings({ activeBrandId: e.target.value })}
                className="os-input"
              >
                {state.brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-canvas border border-slate-200 p-3.5 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-navy-950">Auto-Deduplicate Webhook</div>
              <div className="text-[11px] text-slate-500">Blokir event duplikat berdasarkan idempotencyKey</div>
            </div>
            <input
              type="checkbox"
              checked={state.settings.autoDeduplicateWebhooks}
              onChange={(e) => updateSettings({ autoDeduplicateWebhooks: e.target.checked })}
              className="h-4 w-4 accent-tech-600"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-canvas border border-slate-200 p-3.5 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-navy-950">Tampilkan Badge DEMO DATA</div>
              <div className="text-[11px] text-slate-500">Menjaga transparansi bahwa data bersifat simulasi lokal</div>
            </div>
            <input
              type="checkbox"
              checked={state.settings.demoModeBanner}
              onChange={(e) => updateSettings({ demoModeBanner: e.target.checked })}
              className="h-4 w-4 accent-tech-600"
            />
          </label>
        </section>

        {/* Persistence & Backup/Migration */}
        <section className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl bg-navy-950 text-white p-5 border border-navy-800">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-tech-600/25 text-tech-300">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold">Status Persistensi Lokal</h2>
                <p className="text-[11px] text-slate-400">Dual-write otomatis ke browser Anda</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-navy-900 border border-white/10 p-3">
                <span className="text-slate-400 block text-[10px]">Storage Backend</span>
                <strong className="text-emerald-400">{meta.backend}</strong>
              </div>
              <div className="rounded-xl bg-navy-900 border border-white/10 p-3">
                <span className="text-slate-400 block text-[10px]">Schema Version</span>
                <strong className="tabular-nums">v{meta.schemaVersion}</strong>
              </div>
              <div className="rounded-xl bg-navy-900 border border-white/10 p-3">
                <span className="text-slate-400 block text-[10px]">Ukuran Snapshot</span>
                <strong className="tabular-nums">{(meta.byteSize / 1024).toFixed(1)} KB</strong>
              </div>
              <div className="rounded-xl bg-navy-900 border border-white/10 p-3">
                <span className="text-slate-400 block text-[10px]">Sinkronisasi Terakhir</span>
                <strong>{formatDateTimeID(meta.lastSyncedAt)}</strong>
              </div>
            </div>
          </div>

          <div className="os-card p-5 space-y-4">
            <h2 className="text-base font-bold text-navy-950">Backup JSON v4 &amp; CSV Migration</h2>

            <div className="grid sm:grid-cols-2 gap-2.5">
              <button onClick={handleExportJSON} className="os-btn-primary">
                <Download className="h-4 w-4" /> Export JSON v4
              </button>
              <button onClick={() => jsonInputRef.current?.click()} className="os-btn-secondary">
                <Upload className="h-4 w-4 text-tech-600" /> Import JSON Backup
              </button>
              <input ref={jsonInputRef} type="file" accept=".json,application/json" onChange={handleImportJSON} className="hidden" />
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Importer mendukung migrasi otomatis dari schema lama (termasuk mengganti key legacy <code>merchants</code> / <code>merchantId</code> menjadi <code>brands</code> / <code>brandId</code>).
            </p>

            <div className="grid sm:grid-cols-2 gap-2.5 pt-2 border-t border-slate-100">
              <button onClick={handleExportCSV} className="os-btn-secondary">
                <Download className="h-4 w-4 text-emerald-600" /> Export Transaksi CSV
              </button>
              <button onClick={() => csvInputRef.current?.click()} className="os-btn-secondary">
                <Upload className="h-4 w-4 text-emerald-600" /> Import Transaksi CSV
              </button>
              <input ref={csvInputRef} type="file" accept=".csv,text/csv" onChange={handleImportCSV} className="hidden" />
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                <strong className="text-rose-700 block">Reset Demo Data</strong>
                Kembalikan seluruh record ke dataset awal Indonesia v4.0.
              </div>
              <button
                onClick={() => {
                  if (window.confirm('Yakin reset seluruh data lokal ke demo data awal v4.0?')) {
                    resetDemoData();
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Data
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
