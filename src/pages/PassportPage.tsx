import React, { useRef, useState } from 'react';
import {
  Award,
  BadgeCheck,
  Camera,
  CheckCircle2,
  Download,
  MapPin,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, Modal, PageHeader } from '../components/ui/Primitives';
import { formatCompactIDR, formatDateID, formatIDR, formatNumber, formatPercent } from '../lib/format';
import { AffiliatePassport } from '../types/schema';

function exportAchievementCardPNG(profile: AffiliatePassport) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background Deep Navy gradient
  const grad = ctx.createLinearGradient(0, 0, 1200, 675);
  grad.addColorStop(0, '#050D1E');
  grad.addColorStop(0.58, '#0B1936');
  grad.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 675);

  // Subtle tech grid
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1200; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 675);
    ctx.stroke();
  }
  for (let y = 0; y < 675; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1200, y);
    ctx.stroke();
  }

  // Accent glow
  const glow = ctx.createRadialGradient(980, 140, 20, 980, 140, 320);
  glow.addColorStop(0, 'rgba(37, 99, 235, 0.45)');
  glow.addColorStop(1, 'rgba(37, 99, 235, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1200, 675);

  // Top frame bar
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(60, 56, 44, 44);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px system-ui, sans-serif';
  ctx.fillText('R', 73, 86);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText('Affiliate OS by RATECH', 120, 78);
  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText('PT RAKASA TEKNOLOGI INDONESIA · VERIFIED PASSPORT', 120, 98);

  // DEMO badge
  ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
  ctx.fillRect(940, 56, 200, 38);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
  ctx.strokeRect(940, 56, 200, 38);
  ctx.fillStyle = '#FDE68A';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText('DEMO ACHIEVEMENT', 964, 80);

  // Avatar circle
  ctx.fillStyle = profile.avatarColor || '#2563EB';
  ctx.beginPath();
  ctx.arc(130, 230, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#60A5FA';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(profile.avatarInitials, 130, 245);
  ctx.textAlign = 'left';

  // Name & handle
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 46px system-ui, sans-serif';
  ctx.fillText(profile.fullName, 230, 218);

  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(`${profile.handle}  ·  ${profile.city}  ·  Tier ${profile.tier}`, 230, 256);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 18px system-ui, sans-serif';
  ctx.fillText(profile.headline.slice(0, 78), 230, 290);

  // Stats boxes
  const stats = [
    { label: 'LIFETIME GMV (DEMO)', value: formatCompactIDR(profile.lifetimeGmv) },
    { label: 'LIFETIME COMMISSION', value: formatCompactIDR(profile.lifetimeCommission) },
    { label: 'TRUST SCORE', value: `${profile.trustScore}/100` },
    { label: 'LEAGUE POINTS', value: `${formatNumber(profile.leaguePoints)} pts` },
  ];

  stats.forEach((st, idx) => {
    const bx = 60 + idx * 276;
    const by = 365;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(bx, by, 252, 130);
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 252, 130);

    ctx.fillStyle = '#93C5FD';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(st.label, bx + 22, by + 40);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px system-ui, sans-serif';
    ctx.fillText(st.value, bx + 22, by + 92);
  });

  // Guilds strip
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('GUILDS & VERIFIED TRACKS', 60, 548);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText(profile.guilds.join('  •  '), 60, 582);

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = '500 14px system-ui, sans-serif';
  ctx.fillText(
    `Issued locally from Affiliate OS v4.0 (${new Date().toLocaleDateString('id-ID')}) — ID: ${profile.id}`,
    60,
    632
  );

  const link = document.createElement('a');
  link.download = `ratech-passport-${profile.handle.replace('@', '')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export const PassportPage: React.FC = () => {
  const { state, activeAffiliate, updatePassportAvatar, addEndorsement, pushToast } = useStore();
  const [selectedId, setSelectedId] = useState(activeAffiliate.id);
  const [endorseOpen, setEndorseOpen] = useState(false);
  const [form, setForm] = useState({ fromName: '', fromRole: '', fromOrg: '', skill: 'High-Intent Conversion', message: '' });
  const fileRef = useRef<HTMLInputElement>(null);

  const profile = state.passports.find((p) => p.id === selectedId) || state.passports[0];

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      pushToast('File terlalu besar', 'Maksimal 1.5 MB untuk disimpan di local storage.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updatePassportAvatar(profile.id, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportPNG = () => {
    exportAchievementCardPNG(profile);
    pushToast('Achievement Card diunduh', `PNG untuk ${profile.fullName} siap dibagikan.`);
  };

  const handleAddEndorsement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fromName.trim() || !form.message.trim()) return;
    addEndorsement(profile.id, {
      fromName: form.fromName.trim(),
      fromRole: form.fromRole.trim() || 'Brand Partner',
      fromOrg: form.fromOrg.trim() || 'RATECH Ecosystem',
      skill: form.skill,
      message: form.message.trim(),
    });
    setForm({ fromName: '', fromRole: '', fromOrg: '', skill: 'High-Intent Conversion', message: '' });
    setEndorseOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Affiliate Passport"
        subtitle="Profil kreator terverifikasi ala LinkedIn dengan upload avatar, guild badge, track selesai, endorsement, dan ekspor PNG 1-klik."
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <>
            <button onClick={() => setEndorseOpen(true)} className="os-btn-secondary">
              <MessageSquarePlus className="h-4 w-4 text-tech-600" />
              Beri Endorsement
            </button>
            <button onClick={handleExportPNG} className="os-btn-primary">
              <Download className="h-4 w-4" />
              Export PNG Card
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Passport selector list */}
        <aside className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1 mb-1">
            Direktori Passport ({state.passports.length})
          </div>
          {state.passports.map((p) => {
            const active = p.id === profile.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`w-full text-left flex items-center gap-3 rounded-2xl border p-3.5 transition-all ${
                  active
                    ? 'bg-navy-950 text-white border-navy-950 shadow-card'
                    : 'bg-white border-slate-200/80 hover:border-tech-300 text-navy-950'
                }`}
              >
                {p.avatarDataUrl ? (
                  <img src={p.avatarDataUrl} alt={p.fullName} className="h-11 w-11 rounded-full object-cover border-2 border-tech-400" />
                ) : (
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white"
                    style={{ backgroundColor: p.avatarColor }}
                  >
                    {p.avatarInitials}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold flex items-center gap-1 truncate">
                    {p.fullName}
                    {p.verified && <BadgeCheck className={`h-4 w-4 shrink-0 ${active ? 'text-tech-400' : 'text-tech-600'}`} />}
                  </div>
                  <div className={`text-xs truncate ${active ? 'text-slate-300' : 'text-slate-500'}`}>{p.handle}</div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                    active ? 'bg-tech-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {p.tier}
                </span>
              </button>
            );
          })}
        </aside>

        {/* Main LinkedIn-style Passport */}
        <section className="lg:col-span-8 space-y-5">
          <div className="os-card overflow-hidden">
            {/* Banner */}
            <div className="h-32 bg-gradient-to-r from-navy-950 via-navy-900 to-tech-700 hero-grid-bg relative px-6 flex items-end justify-end pb-3">
              <div className="flex items-center gap-2 rounded-full bg-white/15 backdrop-blur px-3 py-1 text-[11px] font-bold text-white border border-white/20">
                <Trophy className="h-3.5 w-3.5 text-amber-300" />
                {formatNumber(profile.leaguePoints)} League Pts
              </div>
            </div>

            {/* Profile header */}
            <div className="px-6 pb-6">
              <div className="-mt-12 flex flex-wrap items-end justify-between gap-4 mb-4">
                <div className="relative">
                  {profile.avatarDataUrl ? (
                    <img
                      src={profile.avatarDataUrl}
                      alt={profile.fullName}
                      className="h-24 w-24 rounded-2xl object-cover border-4 border-white shadow-card bg-white"
                    />
                  ) : (
                    <div
                      className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white shadow-card text-2xl font-extrabold text-white"
                      style={{ backgroundColor: profile.avatarColor }}
                    >
                      {profile.avatarInitials}
                    </div>
                  )}
                  <button
                    onClick={() => fileRef.current?.click()}
                    className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-tech-600 text-white border-2 border-white shadow hover:bg-tech-700 transition-colors"
                    title="Upload foto/avatar profil"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-tech-50 border border-tech-200 px-3 py-1 text-xs font-bold text-tech-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Trust Score {profile.trustScore}/100
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                    Tier {profile.tier}
                  </span>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-extrabold text-navy-950 flex items-center gap-2">
                  {profile.fullName}
                  {profile.verified && <BadgeCheck className="h-6 w-6 text-tech-600" />}
                </h2>
                <p className="text-sm font-medium text-slate-600 mt-0.5">{profile.headline}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-500">
                  <span className="font-semibold text-tech-600">{profile.handle}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {profile.city}
                  </span>
                  <span>Followers: {formatNumber(profile.followersTotal)}</span>
                  <span>Bergabung {formatDateID(profile.joinedAt)}</span>
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-700 leading-relaxed">{profile.bio}</p>

              {/* Key metrics strip */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Lifetime GMV', value: formatCompactIDR(profile.lifetimeGmv) },
                  { label: 'Lifetime Komisi', value: formatCompactIDR(profile.lifetimeCommission) },
                  { label: 'Conversion Rate', value: formatPercent(profile.conversionRate) },
                  { label: 'Payout Default', value: `${profile.payoutChannel} ${profile.payoutAccountMasked}` },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl bg-canvas border border-slate-200/70 p-3">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{m.label}</div>
                    <div className="text-sm font-extrabold text-navy-950 tabular-nums mt-1 truncate">{m.value}</div>
                  </div>
                ))}
              </div>

              {/* Guilds & Specialties */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Guild &amp; Community Badges
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.guilds.map((g) => (
                    <span
                      key={g}
                      className="inline-flex items-center gap-1.5 rounded-full bg-navy-950 text-white px-3 py-1 text-xs font-semibold"
                    >
                      <Award className="h-3.5 w-3.5 text-amber-300" />
                      {g}
                    </span>
                  ))}
                  {profile.specialties.map((sp) => (
                    <span key={sp} className="rounded-full bg-slate-100 text-navy-900 px-3 py-1 text-xs font-medium">
                      {sp}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Completed Tracks */}
          <div className="os-card p-5">
            <h3 className="text-sm font-bold text-navy-950 flex items-center gap-2 mb-3">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Completed Tracks &amp; Sertifikasi
            </h3>
            {profile.completedTracks.length === 0 ? (
              <p className="text-xs text-slate-500">Belum ada track yang diselesaikan untuk profil ini.</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {profile.completedTracks.map((tr) => (
                  <div key={tr.id} className="rounded-xl border border-slate-200 bg-canvas p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-xs font-bold text-navy-950">{tr.title}</div>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700 tabular-nums shrink-0">
                        Skor {tr.score}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1">
                      {tr.issuer} · {formatDateID(tr.completedAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Endorsements */}
          <div className="os-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-navy-950 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-tech-600" />
                Brand &amp; Peer Endorsements ({profile.endorsements.length})
              </h3>
              <button onClick={() => setEndorseOpen(true)} className="text-xs font-semibold text-tech-600 hover:underline">
                + Tambah
              </button>
            </div>
            {profile.endorsements.length === 0 ? (
              <p className="text-xs text-slate-500">Belum ada endorsement. Jadilah brand atau rekan pertama yang merekomendasikan!</p>
            ) : (
              <div className="space-y-3">
                {profile.endorsements.map((en) => (
                  <div key={en.id} className="rounded-xl border border-slate-200/80 p-4 bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div>
                        <span className="text-xs font-bold text-navy-950">{en.fromName}</span>
                        <span className="text-xs text-slate-500"> · {en.fromRole}, {en.fromOrg}</span>
                      </div>
                      <span className="rounded-full bg-tech-50 text-tech-700 px-2.5 py-0.5 text-[10px] font-bold">
                        {en.skill}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">“{en.message}”</p>
                    <div className="text-[10px] text-slate-400 mt-1.5">{formatDateID(en.createdAt)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Add Endorsement Modal */}
      <Modal
        open={endorseOpen}
        onClose={() => setEndorseOpen(false)}
        title={`Beri Endorsement untuk ${profile.fullName}`}
        subtitle="Rekomendasi langsung tampil pada Affiliate Passport."
      >
        <form onSubmit={handleAddEndorsement} className="space-y-3.5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Nama Pemberi</label>
              <input
                required
                value={form.fromName}
                onChange={(e) => setForm({ ...form, fromName: e.target.value })}
                className="os-input"
                placeholder="cth: Andika Pratama"
              />
            </div>
            <div>
              <label className="os-label">Jabatan</label>
              <input
                value={form.fromRole}
                onChange={(e) => setForm({ ...form, fromRole: e.target.value })}
                className="os-input"
                placeholder="cth: Growth Manager"
              />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="os-label">Brand / Organisasi</label>
              <input
                value={form.fromOrg}
                onChange={(e) => setForm({ ...form, fromOrg: e.target.value })}
                className="os-input"
                placeholder="cth: VoltMobility ID"
              />
            </div>
            <div>
              <label className="os-label">Keahlian</label>
              <select
                value={form.skill}
                onChange={(e) => setForm({ ...form, skill: e.target.value })}
                className="os-input"
              >
                <option>High-Intent Conversion</option>
                <option>Video Storyboarding</option>
                <option>Community Trust</option>
                <option>Retention Funnels</option>
                <option>Fraud-Free Traffic</option>
              </select>
            </div>
          </div>
          <div>
            <label className="os-label">Pesan Rekomendasi</label>
            <textarea
              required
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="os-input"
              placeholder="Ceritakan pengalaman kolaborasi..."
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEndorseOpen(false)} className="os-btn-secondary">
              Batal
            </button>
            <button type="submit" className="os-btn-primary">
              Simpan Endorsement
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
