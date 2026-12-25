import React, { useState } from 'react';
import { CheckCircle2, CreditCard, FileText, Plus, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatDateTimeID, formatIDR } from '../lib/format';
import { PayoutBatch, PayoutChannel } from '../types/schema';

export const PayoutsPage: React.FC = () => {
  const { state, getAffiliate, createPayoutBatch, settlePayoutBatch } = useStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [invoiceBatch, setInvoiceBatch] = useState<PayoutBatch | null>(null);
  const [channel, setChannel] = useState<PayoutChannel>('BCA');
  const [notes, setNotes] = useState('');

  const eligible = state.commissions.filter((c) => c.status === 'Approved' && c.amount > 0 && !c.payoutBatchId);
  const [selectedIds, setSelectedIds] = useState<string[]>(() => eligible.map((e) => e.id));

  const toggleId = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleOpenCreate = () => {
    setSelectedIds(eligible.map((e) => e.id));
    setCreateOpen(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const created = createPayoutBatch(channel, selectedIds, notes.trim() || undefined);
    if (created) {
      setNotes('');
      setCreateOpen(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Payout Batches"
        subtitle="Kelola batch pencairan simulasi via DANA, GoPay, BCA, Mandiri, dan BRI lengkap dengan invoice cetak."
        badge={<DemoBadge label="DEMO SETTLEMENT" />}
        actions={
          <button onClick={handleOpenCreate} className="os-btn-primary">
            <Plus className="h-4 w-4" /> Buat Payout Batch ({eligible.length} siap)
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="os-card p-5">
          <div className="text-xs font-semibold text-slate-500">Total Settled (Demo)</div>
          <div className="text-2xl font-extrabold text-emerald-700 tabular-nums mt-1">
            {formatIDR(state.payoutBatches.filter((b) => b.status === 'Settled').reduce((s, b) => s + b.totalAmount, 0))}
          </div>
        </div>
        <div className="os-card p-5">
          <div className="text-xs font-semibold text-slate-500">Sedang Processing</div>
          <div className="text-2xl font-extrabold text-amber-600 tabular-nums mt-1">
            {formatIDR(state.payoutBatches.filter((b) => b.status === 'Processing').reduce((s, b) => s + b.totalAmount, 0))}
          </div>
        </div>
        <div className="os-card p-5">
          <div className="text-xs font-semibold text-slate-500">Siap Dibuat Batch</div>
          <div className="text-2xl font-extrabold text-tech-700 tabular-nums mt-1">
            {formatIDR(eligible.reduce((s, c) => s + c.amount, 0))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {state.payoutBatches.map((b) => (
          <div key={b.id} className="os-card-hover p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-950 text-white">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-mono text-sm font-extrabold text-navy-950">{b.batchCode}</div>
                    <div className="text-xs text-slate-500">
                      Channel <strong className="text-navy-900">{b.channel}</strong> · Ref {b.referenceNo}
                    </div>
                  </div>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="mt-4 flex items-baseline justify-between rounded-xl bg-canvas p-3.5 border border-slate-200/70">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Total Pencairan</span>
                  <span className="text-xl font-extrabold text-navy-950 tabular-nums">{formatIDR(b.totalAmount)}</span>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <div><strong className="text-navy-900">{b.itemCount}</strong> item komisi</div>
                  <div>{b.recipientIds.length} kreator</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 mt-3">{b.notes}</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] text-slate-400">{formatDateTimeID(b.createdAt)}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setInvoiceBatch(b)}
                  className="os-btn-secondary py-1.5 px-3 text-xs"
                >
                  <FileText className="h-3.5 w-3.5" /> Invoice
                </button>
                {b.status !== 'Settled' && (
                  <button
                    onClick={() => settlePayoutBatch(b.id)}
                    className="os-btn-primary py-1.5 px-3 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Tandai Settled
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Batch Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Buat Payout Batch Baru" size="lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Channel Pencairan</label>
              <select value={channel} onChange={(e) => setChannel(e.target.value as PayoutChannel)} className="os-input">
                <option>BCA</option>
                <option>Mandiri</option>
                <option>BRI</option>
                <option>DANA</option>
                <option>GoPay</option>
              </select>
            </div>
            <div>
              <label className="os-label">Catatan Batch</label>
              <input value={notes} onChange={(e) => setNotes(e.target.value)} className="os-input" placeholder="cth: Payout mingguan akhir Desember" />
            </div>
          </div>

          <div>
            <div className="os-label mb-2">Pilih Komisi Approved ({selectedIds.length}/{eligible.length})</div>
            {eligible.length === 0 ? (
              <p className="text-xs text-slate-500 rounded-xl bg-slate-50 p-4 border border-dashed border-slate-300">
                Tidak ada komisi berstatus Approved yang belum masuk batch.
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto space-y-2 border border-slate-200 rounded-xl p-2.5 bg-canvas">
                {eligible.map((c) => (
                  <label key={c.id} className="flex items-center justify-between gap-3 rounded-lg bg-white p-2.5 border border-slate-200/80 cursor-pointer">
                    <span className="flex items-center gap-2.5 text-xs">
                      <input type="checkbox" checked={selectedIds.includes(c.id)} onChange={() => toggleId(c.id)} className="rounded text-tech-600" />
                      <span>
                        <strong className="font-mono text-navy-950">{c.orderCode}</strong>
                        <span className="text-slate-500 ml-1.5">· {getAffiliate(c.affiliateId)?.fullName}</span>
                      </span>
                    </span>
                    <span className="text-xs font-extrabold text-emerald-700 tabular-nums">{formatIDR(c.amount)}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="os-btn-secondary">Batal</button>
            <button type="submit" disabled={selectedIds.length === 0} className="os-btn-primary">
              Buat Batch Simulasi
            </button>
          </div>
        </form>
      </Modal>

      {/* Printable Invoice Modal */}
      <Modal
        open={Boolean(invoiceBatch)}
        onClose={() => setInvoiceBatch(null)}
        title={`Invoice Pencairan — ${invoiceBatch?.batchCode || ''}`}
        subtitle="Gunakan tombol Cetak untuk menyimpan sebagai PDF."
        size="lg"
      >
        {invoiceBatch && (
          <div className="space-y-6 text-navy-950">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <div className="text-lg font-extrabold tracking-tight">Affiliate OS by RATECH</div>
                <div className="text-xs text-slate-500">PT Rakasa Teknologi Indonesia (RTI)</div>
                <div className="text-xs text-slate-500">Jakarta &amp; Bandung, Indonesia</div>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 mb-1">
                  DEMO INVOICE — NON-TAX
                </span>
                <div className="font-mono text-sm font-extrabold">{invoiceBatch.batchCode}</div>
                <div className="text-xs text-slate-500">Ref: {invoiceBatch.referenceNo}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-canvas rounded-xl p-4 border border-slate-200">
              <div><span className="text-slate-400 block">Channel</span><strong>{invoiceBatch.channel}</strong></div>
              <div><span className="text-slate-400 block">Status</span><strong>{invoiceBatch.status}</strong></div>
              <div><span className="text-slate-400 block">Tanggal</span><strong>{formatDateTimeID(invoiceBatch.createdAt)}</strong></div>
              <div><span className="text-slate-400 block">Total</span><strong className="tabular-nums">{formatIDR(invoiceBatch.totalAmount)}</strong></div>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-[10px] uppercase text-slate-500">
                <tr>
                  <th className="py-2 font-bold">ID Komisi</th>
                  <th className="py-2 font-bold">Order Code</th>
                  <th className="py-2 font-bold">Penerima</th>
                  <th className="py-2 font-bold text-right">Nominal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.commissions
                  .filter((c) => invoiceBatch.commissionIds.includes(c.id))
                  .map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 font-mono font-semibold">{c.id}</td>
                      <td className="py-2.5 font-mono">{c.orderCode}</td>
                      <td className="py-2.5">{getAffiliate(c.affiliateId)?.fullName}</td>
                      <td className="py-2.5 text-right font-bold tabular-nums">{formatIDR(c.amount)}</td>
                    </tr>
                  ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-navy-950">
                  <td colSpan={3} className="py-3 font-extrabold text-sm">Grand Total Batch</td>
                  <td className="py-3 text-right font-extrabold text-base tabular-nums">{formatIDR(invoiceBatch.totalAmount)}</td>
                </tr>
              </tfoot>
            </table>

            <div className="flex justify-end gap-2 no-print pt-2">
              <button onClick={() => setInvoiceBatch(null)} className="os-btn-secondary">Tutup</button>
              <button onClick={() => window.print()} className="os-btn-primary">
                <Printer className="h-4 w-4" /> Cetak / Simpan PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
