import React, { useState } from 'react';
import { Download, RotateCcw, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { downloadFile, formatDateTimeID, formatIDR } from '../lib/format';
import { rowsToCSV } from '../lib/storage';

export const TransactionsPage: React.FC = () => {
  const { state, getBrand, getProduct, getAffiliate, refundTransaction, pushToast } = useStore();
  const [search, setSearch] = useState('');
  const [marketplace, setMarketplace] = useState('ALL');

  const filtered = state.transactions.filter((t) => {
    const matchMp = marketplace === 'ALL' || t.marketplace === marketplace;
    const q = search.toLowerCase();
    const matchQ =
      t.orderCode.toLowerCase().includes(q) ||
      (getBrand(t.brandId)?.name.toLowerCase().includes(q) ?? false) ||
      (getAffiliate(t.affiliateId)?.fullName.toLowerCase().includes(q) ?? false);
    return matchMp && matchQ;
  });

  const handleExportCSV = () => {
    const csv = rowsToCSV(
      filtered.map((t) => ({
        id: t.id,
        orderCode: t.orderCode,
        brandId: t.brandId,
        productId: t.productId,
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
    downloadFile('ratech-transactions.csv', csv, 'text/csv;charset=utf-8;');
    pushToast('CSV Transaksi diekspor', `${filtered.length} baris.`);
  };

  return (
    <div>
      <PageHeader
        title="Transactions"
        subtitle="Daftar transaksi lintas marketplace dengan kalkulasi komisi otomatis dan simulasi refund clawback."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={handleExportCSV} className="os-btn-secondary">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      <div className="mb-5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kode order, brand, atau affiliate..." className="os-input pl-9" />
        </div>
        <select value={marketplace} onChange={(e) => setMarketplace(e.target.value)} className="os-input sm:w-52">
          <option value="ALL">Semua Marketplace</option>
          <option value="Tokopedia">Tokopedia</option>
          <option value="Shopee">Shopee</option>
          <option value="TikTok Shop">TikTok Shop</option>
          <option value="Amazon">Amazon</option>
          <option value="Direct">Direct</option>
        </select>
      </div>

      <div className="os-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 font-bold">Order Code</th>
                <th className="py-3 px-4 font-bold">Brand &amp; Produk</th>
                <th className="py-3 px-4 font-bold">Kreator</th>
                <th className="py-3 px-4 font-bold">Wilayah</th>
                <th className="py-3 px-4 font-bold text-right">Gross GMV</th>
                <th className="py-3 px-4 font-bold text-right">Komisi</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-mono font-bold text-navy-950">{t.orderCode}</div>
                    <div className="text-[10px] text-slate-400">{t.marketplace} · {formatDateTimeID(t.createdAt)}</div>
                  </td>
                  <td className="py-3 px-4 max-w-[220px]">
                    <div className="font-semibold text-navy-900 truncate">{getProduct(t.productId)?.name}</div>
                    <div className="text-[10px] text-slate-500 truncate">{getBrand(t.brandId)?.name}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-medium text-navy-900">{getAffiliate(t.affiliateId)?.fullName}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-600">{t.buyerRegion}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums text-navy-950 whitespace-nowrap">{formatIDR(t.grossAmount)}</td>
                  <td className="py-3 px-4 text-right font-bold tabular-nums text-emerald-600 whitespace-nowrap">
                    {formatIDR(t.commissionAmount)}
                    <div className="text-[10px] text-slate-400 font-medium">{t.commissionRate}%</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap"><StatusBadge status={t.status} /></td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {t.status === 'Completed' && (
                      <button
                        onClick={() => refundTransaction(t.id)}
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100 inline-flex items-center gap-1"
                      >
                        <RotateCcw className="h-3 w-3" /> Refund
                      </button>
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
