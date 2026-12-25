import React, { useState } from 'react';
import { Check, Download, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { downloadFile, formatDateID, formatIDR } from '../lib/format';
import { rowsToCSV } from '../lib/storage';
import { CommissionStatus } from '../types/schema';

export const CommissionsPage: React.FC = () => {
  const { state, getAffiliate, getBrand, updateCommissionStatus, pushToast } = useStore();
  const [filter, setFilter] = useState<'ALL' | CommissionStatus>('ALL');

  const filtered = state.commissions.filter((c) => filter === 'ALL' || c.status === filter);
  const sumBy = (st: CommissionStatus) =>
    state.commissions.filter((c) => c.status === st).reduce((s, c) => s + c.amount, 0);

  const exportCSV = () => {
    const csv = rowsToCSV(
      filtered.map((c) => ({
        id: c.id,
        orderCode: c.orderCode,
        affiliate: getAffiliate(c.affiliateId)?.fullName || c.affiliateId,
        brand: getBrand(c.brandId)?.name || c.brandId,
        rateApplied: c.rateApplied,
        amount: c.amount,
        status: c.status,
        note: c.note,
      }))
    );
    downloadFile('ratech-commissions.csv', csv, 'text/csv;charset=utf-8;');
    pushToast('CSV Komisi diekspor', `${filtered.length} baris diunduh.`);
  };

  return (
    <div>
      <PageHeader
        title="Commissions Ledger"
        subtitle="Buku besar komisi Pending, Approved, Paid, hingga Clawback otomatis dari refund webhook."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={exportCSV} className="os-btn-secondary">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
        <div className="os-card p-4">
          <div className="text-xs font-semibold text-amber-700">Pending Review</div>
          <div className="text-xl font-extrabold text-navy-950 tabular-nums mt-1">{formatIDR(sumBy('Pending'))}</div>
        </div>
        <div className="os-card p-4">
          <div className="text-xs font-semibold text-tech-700">Approved (Siap Batch)</div>
          <div className="text-xl font-extrabold text-navy-950 tabular-nums mt-1">{formatIDR(sumBy('Approved'))}</div>
        </div>
        <div className="os-card p-4">
          <div className="text-xs font-semibold text-emerald-700">Paid / Settled</div>
          <div className="text-xl font-extrabold text-navy-950 tabular-nums mt-1">{formatIDR(sumBy('Paid'))}</div>
        </div>
        <div className="os-card p-4">
          <div className="text-xs font-semibold text-rose-700">Clawback (Reversal)</div>
          <div className="text-xl font-extrabold text-rose-600 tabular-nums mt-1">{formatIDR(sumBy('Clawback'))}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {(['ALL', 'Pending', 'Approved', 'Paid', 'Clawback'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition-colors ${
              filter === s ? 'bg-navy-950 text-white border-navy-950' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {s === 'ALL' ? `Semua (${state.commissions.length})` : s}
          </button>
        ))}
      </div>

      <div className="os-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 font-bold">ID &amp; Order</th>
                <th className="py-3 px-4 font-bold">Kreator</th>
                <th className="py-3 px-4 font-bold">Brand</th>
                <th className="py-3 px-4 font-bold text-right">Rate</th>
                <th className="py-3 px-4 font-bold text-right">Nominal Komisi</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Catatan</th>
                <th className="py-3 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-navy-950">{c.id}</div>
                    <div className="text-[10px] text-slate-400">{c.orderCode} · {formatDateID(c.createdAt)}</div>
                  </td>
                  <td className="py-3 px-4 font-medium text-navy-900 whitespace-nowrap">{getAffiliate(c.affiliateId)?.fullName}</td>
                  <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{getBrand(c.brandId)?.name}</td>
                  <td className="py-3 px-4 text-right tabular-nums text-slate-600">{c.rateApplied}%</td>
                  <td className={`py-3 px-4 text-right font-extrabold tabular-nums whitespace-nowrap ${c.amount < 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {formatIDR(c.amount)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap"><StatusBadge status={c.status} /></td>
                  <td className="py-3 px-4 text-slate-500 max-w-[210px] truncate" title={c.note}>{c.note}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {c.status === 'Pending' && (
                      <button
                        onClick={() => updateCommissionStatus(c.id, 'Approved', 'Disetujui manual')}
                        className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-700 hover:bg-emerald-100 inline-flex items-center gap-1"
                      >
                        <Check className="h-3 w-3" /> Approve
                      </button>
                    )}
                    {c.status === 'Approved' && (
                      <button
                        onClick={() => updateCommissionStatus(c.id, 'Pending', 'Dikembalikan ke Pending')}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-200 inline-flex items-center gap-1"
                      >
                        <RotateCcw className="h-3 w-3" /> Hold
                      </button>
                    )}
                    {c.payoutBatchId && (
                      <span className="ml-1.5 text-[10px] font-mono text-tech-600">{c.payoutBatchId}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
