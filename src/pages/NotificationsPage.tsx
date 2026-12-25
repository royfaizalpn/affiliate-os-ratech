import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Bell, CheckCheck, CreditCard, Megaphone, ShieldAlert, Trophy, Webhook } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DemoBadge, PageHeader } from '../components/ui/Primitives';
import { relativeTimeID } from '../lib/format';
import { NotificationItem } from '../types/schema';

export const NotificationsPage: React.FC = () => {
  const { state, unreadNotifications, markNotificationRead, markAllNotificationsRead } = useStore();
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | NotificationItem['type']>('ALL');
  const navigate = useNavigate();

  const filtered = state.notifications.filter((n) => {
    if (filter === 'ALL') return true;
    if (filter === 'UNREAD') return !n.read;
    return n.type === filter;
  });

  const getIcon = (t: NotificationItem['type']) => {
    switch (t) {
      case 'payout': return { Icon: CreditCard, cls: 'bg-emerald-50 text-emerald-600' };
      case 'fraud': return { Icon: ShieldAlert, cls: 'bg-rose-50 text-rose-600' };
      case 'promo': return { Icon: Megaphone, cls: 'bg-tech-50 text-tech-600' };
      case 'endorsement': return { Icon: Award, cls: 'bg-indigo-50 text-indigo-600' };
      case 'webhook': return { Icon: Webhook, cls: 'bg-amber-50 text-amber-600' };
      case 'league': return { Icon: Trophy, cls: 'bg-amber-50 text-amber-600' };
      default: return { Icon: Bell, cls: 'bg-slate-100 text-slate-600' };
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications Center"
        subtitle={`${unreadNotifications} notifikasi belum dibaca dari payout, promo, Fraud Guard, dan webhook.`}
        badge={<DemoBadge label="DEMO DATA" />}
        actions={
          <button onClick={markAllNotificationsRead} className="os-btn-secondary" disabled={unreadNotifications === 0}>
            <CheckCheck className="h-4 w-4" /> Tandai Semua Dibaca
          </button>
        }
      />

      <div className="flex flex-wrap gap-2 mb-5">
        {(['ALL', 'UNREAD', 'payout', 'fraud', 'promo', 'webhook', 'endorsement'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold border capitalize transition-colors ${
              filter === f ? 'bg-navy-950 text-white border-navy-950' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f === 'ALL' ? 'Semua' : f === 'UNREAD' ? `Belum Dibaca (${unreadNotifications})` : f}
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {filtered.map((n) => {
          const { Icon, cls } = getIcon(n.type);
          return (
            <div
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                if (n.linkTo) navigate(n.linkTo);
              }}
              className={`os-card-hover p-4 flex items-start gap-3.5 cursor-pointer ${!n.read ? 'border-tech-300 bg-tech-50/30' : ''}`}
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cls}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-navy-950">{n.title}</h3>
                  {!n.read && <span className="h-2 w-2 rounded-full bg-tech-600 shrink-0" />}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
                <div className="text-[10px] text-slate-400 mt-1">{relativeTimeID(n.createdAt)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
