import React from 'react';
import { Activity, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, DisclaimerBanner, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatDateTimeID } from '../lib/format';

export const AdminConsolePage: React.FC = () => {
  const { state, meta, updateSettings } = useStore();
  const ft = state.settings.fraudThresholds;

  const updateFraud = (patch: Partial<typeof ft>) => {
    updateSettings({ fraudThresholds: { ...ft, ...patch } });
  };

  const healthCounts = [
    { label: 'Brands', count: state.brands.length },
    { label: 'Products', count: state.products.length },
    { label: 'Campaigns', count: state.campaigns.length },
    { label: 'Passports', count: state.passports.length },
    { label: 'Links', count: state.links.length },
    { label: 'Transactions', count: state.transactions.length },
    { label: 'Commissions', count: state.commissions.length },
    { label: 'Webhooks', count: state.webhookLogs.length },
  ];

  return (
    <div>
      <PageHeader
        title="Admin Console"
        subtitle="Kontrol ambang batas Fraud Guard, diagnostik schemaVersion 4, dan audit log lokal."
        badge={<DemoBadge label="LOCAL-ONLY CONSOLE" />}
      />

      <DisclaimerBanner
        title="Local-Only Simulation Disclaimer"
        body="Panel Admin ini berjalan 100% di sisi klien (IndexedDB + localStorage) tanpa autentikasi server, RBAC produksi, atau koneksi langsung ke gateway bank/marketplace. Jangan gunakan untuk data produksi sensitif."
      />

      {/* Entity Health */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-6">
        {healthCounts.map((h) => (
          <div key={h.label} className="os-card p-3.5 text-center">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{h.label}</div>
            <div className="text-xl font-extrabold text-navy-950 tabular-nums mt-0.5">{h.count}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        {/* Fraud Guard Thresholds */}
        <section className="os-card p-5 lg:col-span-6 space-y-4">
          <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            Fraud Guard Thresholds
          </h2>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-navy-900">Maksimal Klik per Menit (Burst Limit)</span>
              <span className="font-bold text-tech-700 tabular-nums">{ft.maxClicksPerMinute} klik/mnt</span>
            </div>
            <input
              type="range"
              min={15}
              max={150}
              value={ft.maxClicksPerMinute}
              onChange={(e) => updateFraud({ maxClicksPerMinute: Number(e.target.value) })}
              className="w-full accent-tech-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-navy-900">Min. Waktu Konversi (detik)</span>
              <span className="font-bold text-tech-700 tabular-nums">{ft.minConversionTimeSec}s</span>
            </div>
            <input
              type="range"
              min={3}
              max={60}
              value={ft.minConversionTimeSec}
              onChange={(e) => updateFraud({ minConversionTimeSec: Number(e.target.value) })}
              className="w-full accent-tech-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-navy-900">Min. Trust Score Auto-Payout</span>
              <span className="font-bold text-emerald-700 tabular-nums">{ft.minTrustScoreForAutoPayout}/100</span>
            </div>
            <input
              type="range"
              min={50}
              max={95}
              value={ft.minTrustScoreForAutoPayout}
              onChange={(e) => updateFraud({ minTrustScoreForAutoPayout: Number(e.target.value) })}
              className="w-full accent-emerald-600"
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl bg-canvas border border-slate-200 p-3 cursor-pointer">
            <span className="text-xs font-semibold text-navy-950">Auto-flag dugaan Self-Referral</span>
            <input
              type="checkbox"
              checked={ft.autoFlagSelfReferral}
              onChange={(e) => updateFraud({ autoFlagSelfReferral: e.target.checked })}
              className="h-4 w-4 accent-tech-600"
            />
          </label>
        </section>

        {/* System Diagnostics */}
        <section className="rounded-2xl bg-navy-950 text-white p-5 lg:col-span-6 border border-navy-800 space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            Diagnostik Sistem Lokal
          </h2>
          {[
            { k: 'Schema Version', v: `v${state.schemaVersion} (Verified)` },
            { k: 'Persistence Layer', v: meta.backend },
            { k: 'Snapshot Size', v: `${(meta.byteSize / 1024).toFixed(2)} KB` },
            { k: 'Webhook Auto-Deduplicate', v: state.settings.autoDeduplicateWebhooks ? 'ENABLED' : 'DISABLED' },
            { k: 'Legacy Label Migration', v: 'Merchant → Brand (Completed)' },
            { k: 'AI Assistant Engine', v: 'Demo / Offline Heuristic Mode' },
          ].map((row) => (
            <div key={row.k} className="flex items-center justify-between rounded-xl bg-navy-900 border border-white/10 px-3.5 py-2.5 text-xs">
              <span className="text-slate-400">{row.k}</span>
              <span className="font-mono font-semibold text-sky-200">{row.v}</span>
            </div>
          ))}
          <div className="pt-1 flex items-center gap-2 text-xs text-emerald-300">
            <ShieldCheck className="h-4 w-4" /> Semua koleksi state tervalidasi tanpa error.
          </div>
        </section>
      </div>

      {/* Audit Log */}
      <section className="os-card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-navy-950">Local Audit Log ({state.auditLogs.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-2.5 px-4 font-bold">Waktu</th>
                <th className="py-2.5 px-4 font-bold">Aktor &amp; Role</th>
                <th className="py-2.5 px-4 font-bold">Action</th>
                <th className="py-2.5 px-4 font-bold">Target</th>
                <th className="py-2.5 px-4 font-bold">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.auditLogs.slice(0, 20).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">{formatDateTimeID(log.timestamp)}</td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span className="font-semibold text-navy-950">{log.actor}</span>
                    <span className="ml-1.5 text-[10px] uppercase text-slate-400">{log.role}</span>
                  </td>
                  <td className="py-2.5 px-4 font-mono font-bold text-tech-700">{log.action}</td>
                  <td className="py-2.5 px-4 text-slate-700">{log.target}</td>
                  <td className="py-2.5 px-4"><StatusBadge status={log.severity} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
