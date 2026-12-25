import React, { useState } from 'react';
import { Copy, RotateCcw, Send, ShieldCheck, Webhook } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatDateTimeID, formatIDR } from '../lib/format';
import { Marketplace, WebhookLog } from '../types/schema';

export const WebhooksPage: React.FC = () => {
  const { state, getBrand, simulateWebhook } = useStore();
  const [eventType, setEventType] = useState<WebhookLog['eventType']>('order.paid');
  const [marketplace, setMarketplace] = useState<Marketplace>('Tokopedia');
  const [brandId, setBrandId] = useState(state.brands[0]?.id || 'BRD-002');
  const [orderCode, setOrderCode] = useState('TKP-2612-9955');
  const [amount, setAmount] = useState(1_850_000);
  const [idempotencyKey, setIdempotencyKey] = useState('idem-demo-9955');
  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(state.webhookLogs[0] || null);

  const handleFire = (e: React.FormEvent) => {
    e.preventDefault();
    const res = simulateWebhook({
      eventType,
      marketplace,
      brandId,
      orderCode: orderCode.trim() || `ORD-${Date.now().toString().slice(-4)}`,
      amount: Number(amount) || 500_000,
      idempotencyKey: idempotencyKey.trim() || `idem-${Date.now()}`,
    });
    setSelectedLog(res);
  };

  const triggerDuplicate = () => {
    const res = simulateWebhook({
      eventType: 'order.paid',
      marketplace: 'Tokopedia',
      brandId: 'BRD-002',
      orderCode: 'TKP-2612-8841',
      amount: 5_550_000,
      idempotencyKey: 'idem-tkp-8841',
    });
    setSelectedLog(res);
  };

  const triggerRefundClawback = () => {
    const paid = state.transactions.find((t) => t.status === 'Completed');
    const code = paid?.orderCode || orderCode;
    const res = simulateWebhook({
      eventType: 'order.refunded',
      marketplace: paid?.marketplace || 'Shopee',
      brandId: paid?.brandId || brandId,
      orderCode: code,
      amount: paid?.grossAmount || amount,
      idempotencyKey: `idem-refund-${code}-${Date.now().toString().slice(-3)}`,
    });
    setSelectedLog(res);
  };

  return (
    <div>
      <PageHeader
        title="Webhook Sandbox"
        subtitle="Uji event order.paid, deduplikasi idempotency key, dan refund clawback otomatis secara lokal."
        badge={<DemoBadge label="SIMULATED ENGINE" />}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <form onSubmit={handleFire} className="os-card p-5 lg:col-span-6 space-y-3.5">
          <h2 className="text-base font-bold text-navy-950 flex items-center gap-2">
            <Webhook className="h-4 w-4 text-tech-600" />
            Fire Simulated Event
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Event Type</label>
              <select value={eventType} onChange={(e) => setEventType(e.target.value as WebhookLog['eventType'])} className="os-input">
                <option value="order.paid">order.paid</option>
                <option value="order.refunded">order.refunded</option>
                <option value="order.chargeback">order.chargeback</option>
                <option value="payout.settled">payout.settled</option>
              </select>
            </div>
            <div>
              <label className="os-label">Marketplace</label>
              <select value={marketplace} onChange={(e) => setMarketplace(e.target.value as Marketplace)} className="os-input">
                <option>Tokopedia</option>
                <option>Shopee</option>
                <option>Amazon</option>
                <option>TikTok Shop</option>
                <option>Direct</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Brand</label>
              <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="os-input">
                {state.brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="os-label">Amount (IDR)</label>
              <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="os-input" />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Order Code</label>
              <input value={orderCode} onChange={(e) => setOrderCode(e.target.value)} className="os-input font-mono" />
            </div>
            <div>
              <label className="os-label">Idempotency Key</label>
              <input value={idempotencyKey} onChange={(e) => setIdempotencyKey(e.target.value)} className="os-input font-mono" />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button type="submit" className="os-btn-primary flex-1">
              <Send className="h-4 w-4" /> Kirim Webhook
            </button>
            <button type="button" onClick={triggerDuplicate} className="os-btn-secondary text-xs">
              <Copy className="h-3.5 w-3.5 text-amber-600" /> Test Duplikat
            </button>
            <button type="button" onClick={triggerRefundClawback} className="os-btn-secondary text-xs">
              <RotateCcw className="h-3.5 w-3.5 text-rose-600" /> Test Clawback
            </button>
          </div>
        </form>

        {/* Payload Inspector */}
        <div className="rounded-2xl bg-navy-950 text-white p-5 lg:col-span-6 flex flex-col justify-between border border-navy-800">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-tech-400">Payload Inspector</span>
              {selectedLog && <StatusBadge status={selectedLog.status} />}
            </div>
            {selectedLog ? (
              <pre className="rounded-xl bg-navy-900 border border-white/10 p-4 text-[11px] font-mono text-sky-200 overflow-x-auto max-h-[250px] leading-relaxed">
                {JSON.stringify(
                  {
                    id: selectedLog.id,
                    eventId: selectedLog.eventId,
                    idempotencyKey: selectedLog.idempotencyKey,
                    eventType: selectedLog.eventType,
                    status: selectedLog.status,
                    processingMs: selectedLog.processingMs,
                    payload: selectedLog.payload,
                  },
                  null,
                  2
                )}
              </pre>
            ) : (
              <p className="text-xs text-slate-400">Pilih salah satu log webhook di tabel bawah untuk inspeksi payload.</p>
            )}
          </div>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Auto-Deduplication: {state.settings.autoDeduplicateWebhooks ? 'AKTIF' : 'NONAKTIF'}
          </div>
        </div>
      </div>

      {/* Webhook Logs */}
      <div className="os-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 font-bold">Event ID &amp; Tipe</th>
                <th className="py-3 px-4 font-bold">Idempotency Key</th>
                <th className="py-3 px-4 font-bold">Brand / Order</th>
                <th className="py-3 px-4 font-bold text-right">Amount</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.webhookLogs.map((w) => (
                <tr
                  key={w.id}
                  onClick={() => setSelectedLog(w)}
                  className={`cursor-pointer transition-colors ${selectedLog?.id === w.id ? 'bg-tech-50/70' : 'hover:bg-slate-50'}`}
                >
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-navy-950">{w.eventType}</div>
                    <div className="text-[10px] text-slate-400">{w.id} · {formatDateTimeID(w.receivedAt)}</div>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">{w.idempotencyKey}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-navy-900">{w.orderCode}</div>
                    <div className="text-[10px] text-slate-500">{getBrand(w.brandId)?.name} · {w.marketplace}</div>
                  </td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums text-navy-950 whitespace-nowrap">{formatIDR(w.amount)}</td>
                  <td className="py-3 px-4 whitespace-nowrap"><StatusBadge status={w.status} /></td>
                  <td className="py-3 px-4 text-right font-mono text-slate-500">{w.processingMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
