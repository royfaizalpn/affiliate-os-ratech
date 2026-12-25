import { AffiliatePassport } from '../types/schema';
import { formatCompactIDR, formatNumber } from './format';

export function exportAchievementCardPNG(profile: AffiliatePassport) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep Navy gradient background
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

  // Brand mark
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
