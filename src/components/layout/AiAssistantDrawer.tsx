import React, { useState } from 'react';
import { Bot, Send, Sparkles, WifiOff, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatIDR } from '../../lib/format';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

const PROMPTS = [
  'Ringkas performa revenue & komisi hari ini',
  'Brand mana yang paling cocok dipromosikan?',
  'Ada anomali Fraud Guard atau webhook?',
  'Buatkan hook TikTok untuk RATECH Pulse 4G',
];

export const AiAssistantDrawer: React.FC = () => {
  const { aiOpen, setAiOpen, state } = useStore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm-0',
      role: 'assistant',
      text: 'Halo! Saya **Affiliate OS AI Assistant (Demo / Offline Mode)**. Seluruh jawaban dihitung secara lokal dari data workspace Anda di browser—tidak memanggil API eksternal. Pilih prompt cepat atau ketik pertanyaan!',
    },
  ]);

  if (!aiOpen) return null;

  const generateOfflineReply = (query: string): string => {
    const q = query.toLowerCase();
    const totalGmv = state.transactions
      .filter((t) => t.status === 'Completed')
      .reduce((s, t) => s + t.grossAmount, 0);
    const totalComm = state.commissions
      .filter((c) => c.status !== 'Clawback')
      .reduce((s, c) => s + c.amount, 0);
    const approvedReady = state.commissions
      .filter((c) => c.status === 'Approved' && c.amount > 0)
      .reduce((s, c) => s + c.amount, 0);
    const flaggedLinks = state.links.filter((l) => l.fraudStatus === 'Flagged');
    const dedupCount = state.webhookLogs.filter((w) => w.status === 'Deduplicated').length;
    const clawbacks = state.commissions.filter((c) => c.status === 'Clawback').length;

    if (q.includes('ringkas') || q.includes('performa') || q.includes('revenue') || q.includes('komisi')) {
      return `Ringkasan lokal (DEMO DATA):\n• GMV Completed: ${formatIDR(totalGmv)} dari ${state.transactions.filter((t) => t.status === 'Completed').length} transaksi.\n• Total Komisi Gross: ${formatIDR(totalComm)}.\n• Siap Payout (Approved): ${formatIDR(approvedReady)}.\n• Total Brand Aktif: ${state.brands.filter((b) => b.status === 'Active').length} | Kampanye: ${state.campaigns.length}.`;
    }

    if (q.includes('brand') || q.includes('promosi') || q.includes('terbaik')) {
      const sorted = [...state.products].sort((a, b) => b.commissionRate + b.boostRate - (a.commissionRate + a.boostRate));
      const top = sorted[0];
      const brand = state.brands.find((b) => b.id === top.brandId);
      return `Rekomendasi konversi tinggi (Offline Heuristic):\n1. **${top.name}** (${brand?.name}) — komisi efektif **${top.commissionRate + top.boostRate}%** (${top.commissionRate}% + ${top.boostRate}% boost).\n2. Harga rata-rata: ${formatIDR(top.price)}, rating ${top.rating}/5 di ${top.marketplaces.join(', ')}.\nTip: Gunakan kode promo aktif di menu Brands & Promos untuk mendorong CTR.`;
    }

    if (q.includes('fraud') || q.includes('anomali') || q.includes('webhook')) {
      return `Status Keamanan & Webhook (Lokal):\n• Link Flagged Fraud Guard: **${flaggedLinks.length}** ${flaggedLinks[0] ? `(${flaggedLinks[0].code} — ${flaggedLinks[0].fraudReason})` : ''}\n• Webhook Deduplicated: **${dedupCount} event** diblokir idempotency key.\n• Refund Clawback tercatat: **${clawbacks} entri**.`;
    }

    if (q.includes('hook') || q.includes('tiktok') || q.includes('script') || q.includes('konten')) {
      return `Hook TikTok 3 Detik (Offline Generator — RATECH Pulse 4G):\n"Jujur, dulu biaya BBM armada bocor tanpa ketahuan—sejak pasang modul Pulse 4G ini, idle mesin & rute langsung kebaca di HP real-time!"\nCTA: "Cek link go.ratech.id di bio + pakai kode RATECHBOOST3 (simulasi)."`;
    }

    return `Mode Offline memproses "${query}": Saat ini workspace menyimpan ${state.brands.length} brand, ${state.passports.length} passport kreator, ${state.links.length} link tracking, dan ${state.webhookLogs.length} log webhook (schemaVersion: 4). Coba tanyakan tentang *ringkasan performa*, *rekomendasi brand*, *Fraud Guard*, atau *hook TikTok*.`;
  };

  const handleSend = (text?: string) => {
    const clean = (text ?? input).trim();
    if (!clean) return;
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const botMsg: Message = { id: `a-${Date.now() + 1}`, role: 'assistant', text: generateOfflineReply(clean) };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div className="fixed inset-0 bg-navy-950/40 backdrop-blur-[2px]" onClick={() => setAiOpen(false)} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-float border-l border-slate-200">
        <div className="bg-navy-950 px-5 py-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tech-600/30 border border-tech-400/40 text-tech-200">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold flex items-center gap-2">
                  RATECH AI Assistant
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-200 border border-amber-300/30">
                    <WifiOff className="h-2.5 w-2.5" />
                    Demo / Offline
                  </span>
                </h3>
                <p className="text-[11px] text-slate-400">Analitik lokal dari state workspace Anda</p>
              </div>
            </div>
            <button onClick={() => setAiOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-[11px] text-amber-900 font-medium">
          Mode Offline/Demo aktif: Respons dibuat oleh mesin aturan lokal tanpa koneksi LLM cloud.
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-canvas">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-tech-600 text-white rounded-br-sm'
                    : 'bg-white border border-slate-200 text-navy-950 rounded-bl-sm shadow-soft'
                }`}
              >
                {m.text.split('**').map((part, idx) =>
                  idx % 2 === 1 ? <strong key={idx} className="font-bold">{part}</strong> : <span key={idx}>{part}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-200 bg-white px-4 py-3 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => handleSend(p)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-navy-900 hover:border-tech-400 hover:bg-tech-50 hover:text-tech-700 transition-colors"
              >
                <Sparkles className="h-3 w-3 text-tech-600" />
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanya metrik, brand, fraud, atau hook konten..."
              className="os-input py-2 text-xs"
            />
            <button type="submit" className="os-btn-primary px-3 py-2 shrink-0">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
};
