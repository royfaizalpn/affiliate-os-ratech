import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, BadgeCheck, Power, Search, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader, StatusBadge } from '../components/ui/Primitives';
import { formatCompactIDR, formatNumber, formatPercent } from '../lib/format';

export const AffiliatesPage: React.FC = () => {
  const { state, toggleAffiliateStatus } = useStore();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const filtered = state.passports.filter(
    (p) =>
      p.fullName.toLowerCase().includes(search.toLowerCase()) ||
      p.handle.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <PageHeader
        title="Affiliates Directory"
        subtitle="Kelola jaringan kreator, tier, Trust Score Fraud Guard, dan status aktivasi akun."
        badge={<DemoBadge label="DEMO DATA" />}
      />

      <div className="mb-5 relative max-w-sm">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, handle, atau kota..." className="os-input pl-9" />
      </div>

      <div className="os-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 font-bold">Kreator</th>
                <th className="py-3 px-4 font-bold">Tier &amp; Guild</th>
                <th className="py-3 px-4 font-bold text-right">Followers</th>
                <th className="py-3 px-4 font-bold text-right">CVR</th>
                <th className="py-3 px-4 font-bold text-right">Trust Score</th>
                <th className="py-3 px-4 font-bold text-right">Lifetime GMV</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                        style={{ backgroundColor: a.avatarColor }}
                      >
                        {a.avatarInitials}
                      </div>
                      <div>
                        <div className="font-bold text-navy-950 flex items-center gap-1 whitespace-nowrap">
                          {a.fullName}
                          {a.verified && <BadgeCheck className="h-3.5 w-3.5 text-tech-600" />}
                        </div>
                        <div className="text-[10px] text-slate-500">{a.handle} · {a.city}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-bold text-navy-900">{a.tier}</span>
                    <div className="text-[10px] text-slate-500 truncate max-w-[180px]">{a.guilds[0] || '-'}</div>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-navy-900 font-semibold">{formatNumber(a.followersTotal)}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-emerald-700">{formatPercent(a.conversionRate)}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    <span className={`inline-flex items-center gap-1 font-bold ${a.trustScore >= 85 ? 'text-emerald-600' : a.trustScore >= 70 ? 'text-amber-600' : 'text-rose-600'}`}>
                      <ShieldCheck className="h-3.5 w-3.5" /> {a.trustScore}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-navy-950 whitespace-nowrap">{formatCompactIDR(a.lifetimeGmv)}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={a.status} /></td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => navigate('/passport')}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[10px] font-bold text-tech-700 hover:bg-tech-50 inline-flex items-center gap-1"
                      >
                        <Award className="h-3 w-3" /> Passport
                      </button>
                      <button
                        onClick={() => toggleAffiliateStatus(a.id)}
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-navy-950"
                        title="Toggle aktif/suspend"
                      >
                        <Power className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
