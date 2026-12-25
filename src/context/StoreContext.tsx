import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AffiliateLink,
  AffiliateOSState,
  AffiliatePassport,
  Brand,
  Campaign,
  Commission,
  CommissionStatus,
  ContentBrief,
  Endorsement,
  FraudSeverity,
  HubTask,
  Marketplace,
  PayoutBatch,
  PayoutChannel,
  PersistenceMeta,
  Product,
  PromoBroadcast,
  RoleScope,
  Transaction,
  WebhookLog,
} from '../types/schema';
import { createSeedState } from '../data/seed';
import { loadPersistedState, migrateToV4, savePersistedState } from '../lib/storage';
import { formatIDR, uid } from '../lib/format';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

interface SimulateWebhookInput {
  eventType: WebhookLog['eventType'];
  marketplace: Marketplace;
  brandId: string;
  orderCode: string;
  amount: number;
  idempotencyKey: string;
  affiliateId?: string;
  productId?: string;
  campaignId?: string;
}

interface StoreContextValue {
  state: AffiliateOSState;
  meta: PersistenceMeta;
  hydrated: boolean;
  roleScope: RoleScope;
  setRoleScope: (role: RoleScope) => void;
  activeAffiliate: AffiliatePassport;
  activeBrand: Brand;
  unreadNotifications: number;
  aiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;

  // Lookup helpers
  getBrand: (id: string) => Brand | undefined;
  getProduct: (id: string) => Product | undefined;
  getCampaign: (id: string) => Campaign | undefined;
  getAffiliate: (id: string) => AffiliatePassport | undefined;
  getLink: (id: string) => AffiliateLink | undefined;

  // Mutations
  addBrand: (input: Omit<Brand, 'id' | 'joinedAt' | 'totalGmv'>) => void;
  toggleBrandStatus: (id: string) => void;
  addPromo: (input: Omit<PromoBroadcast, 'id' | 'createdAt' | 'sentCount'>) => void;
  addProduct: (input: Omit<Product, 'id' | 'totalSales'>) => void;
  addCampaign: (input: Omit<Campaign, 'id' | 'spent' | 'activeAffiliates' | 'conversions' | 'gmvGenerated'>) => void;
  toggleCampaignStatus: (id: string) => void;
  createLink: (input: { affiliateId: string; brandId: string; productId: string; campaignId: string; marketplace: Marketplace; customSlug?: string; shareQueued?: boolean }) => AffiliateLink;
  simulateLinkClick: (linkId: string, burst?: number) => void;
  toggleLinkShareQueue: (linkId: string) => void;
  setLinkFraudStatus: (linkId: string, status: FraudSeverity, reason?: string) => void;
  updateCommissionStatus: (commissionId: string, status: CommissionStatus, note?: string) => void;
  createPayoutBatch: (channel: PayoutChannel, commissionIds: string[], notes?: string) => PayoutBatch | null;
  settlePayoutBatch: (batchId: string) => void;
  refundTransaction: (transactionId: string, reason?: string) => void;
  simulateWebhook: (input: SimulateWebhookInput) => WebhookLog;
  updatePassportAvatar: (affiliateId: string, dataUrl: string) => void;
  updatePassportGoal: (affiliateId: string, goal: number) => void;
  addEndorsement: (affiliateId: string, endorsement: Omit<Endorsement, 'id' | 'createdAt'>) => void;
  toggleAffiliateStatus: (affiliateId: string) => void;
  addContentBrief: (input: Omit<ContentBrief, 'id' | 'updatedAt'>) => void;
  updateContentBriefStatus: (id: string, status: ContentBrief['status']) => void;
  toggleHubTask: (taskId: string) => void;
  addHubTask: (input: Omit<HubTask, 'id' | 'done'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (partial: Partial<AffiliateOSState['settings']>) => void;
  importFullState: (raw: unknown) => { ok: boolean; message: string };
  importTransactionsCSV: (rows: Array<Record<string, string>>) => number;
  resetDemoData: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AffiliateOSState>(() => createSeedState());
  const [meta, setMeta] = useState<PersistenceMeta>({
    backend: 'IndexedDB + localStorage',
    lastSyncedAt: new Date().toISOString(),
    byteSize: 0,
    schemaVersion: 4,
    healthy: true,
  });
  const [hydrated, setHydrated] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const skipFirstSave = useRef(true);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = uid('TST');
      setToasts((prev) => [{ id, title, description, variant }, ...prev].slice(0, 4));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let active = true;
    loadPersistedState().then(({ state: loaded, meta: loadedMeta }) => {
      if (!active) return;
      setState(loaded);
      setMeta(loadedMeta);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipFirstSave.current) {
      skipFirstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      savePersistedState(state).then(setMeta);
    }, 180);
    return () => clearTimeout(timer);
  }, [state, hydrated]);

  const roleScope = state.settings.defaultRole;

  const setRoleScope = useCallback((role: RoleScope) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, defaultRole: role },
    }));
  }, []);

  const getBrand = useCallback((id: string) => state.brands.find((b) => b.id === id), [state.brands]);
  const getProduct = useCallback((id: string) => state.products.find((p) => p.id === id), [state.products]);
  const getCampaign = useCallback((id: string) => state.campaigns.find((c) => c.id === id), [state.campaigns]);
  const getAffiliate = useCallback((id: string) => state.passports.find((a) => a.id === id), [state.passports]);
  const getLink = useCallback((id: string) => state.links.find((l) => l.id === id), [state.links]);

  const activeAffiliate = useMemo(
    () => state.passports.find((p) => p.id === state.settings.activeAffiliateId) || state.passports[0],
    [state.passports, state.settings.activeAffiliateId]
  );

  const activeBrand = useMemo(
    () => state.brands.find((b) => b.id === state.settings.activeBrandId) || state.brands[0],
    [state.brands, state.settings.activeBrandId]
  );

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const addAudit = (prev: AffiliateOSState, action: string, target: string, severity: 'info' | 'warning' | 'critical' = 'info') => [
    {
      id: uid('AUD'),
      actor: prev.settings.defaultRole === 'admin' ? 'Admin RTI' : prev.settings.defaultRole === 'brand' ? activeBrand?.name || 'Brand' : activeAffiliate?.fullName || 'Affiliate',
      role: prev.settings.defaultRole,
      action,
      target,
      timestamp: new Date().toISOString(),
      severity,
    },
    ...prev.auditLogs,
  ].slice(0, 60);

  const addBrand = useCallback(
    (input: Omit<Brand, 'id' | 'joinedAt' | 'totalGmv'>) => {
      const brand: Brand = { ...input, id: uid('BRD'), totalGmv: 0, joinedAt: new Date().toISOString() };
      setState((prev) => ({
        ...prev,
        brands: [brand, ...prev.brands],
        auditLogs: addAudit(prev, 'BRAND_CREATED', brand.name),
      }));
      pushToast('Brand ditambahkan', `${brand.name} siap menjalankan kampanye.`);
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const toggleBrandStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        brands: prev.brands.map((b) => (b.id === id ? { ...b, status: b.status === 'Active' ? 'Paused' : 'Active' } : b)),
      }));
      pushToast('Status brand diperbarui', undefined, 'info');
    },
    [pushToast]
  );

  const addPromo = useCallback(
    (input: Omit<PromoBroadcast, 'id' | 'createdAt' | 'sentCount'>) => {
      const sentCount = input.status === 'Live' ? 142 : 0;
      const promo: PromoBroadcast = {
        ...input,
        id: uid('PRM'),
        createdAt: new Date().toISOString(),
        sentCount,
      };
      setState((prev) => ({
        ...prev,
        promos: [promo, ...prev.promos],
        notifications: [
          {
            id: uid('NTF'),
            type: 'promo',
            title: `Promo Broadcast: ${promo.title}`,
            body: `Kode ${promo.code} (+${promo.commissionBoost}% boost) untuk ${promo.audience}.`,
            createdAt: new Date().toISOString(),
            read: false,
            linkTo: '/brands',
          },
          ...prev.notifications,
        ],
        auditLogs: addAudit(prev, 'PROMO_BROADCAST_CREATED', `${promo.code} (+${promo.commissionBoost}%)`),
      }));
      pushToast('Promo berhasil disiarkan', `Kode ${promo.code} aktif dengan boost +${promo.commissionBoost}%.`);
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'totalSales'>) => {
      const product: Product = { ...input, id: uid('PRD'), totalSales: 0 };
      setState((prev) => ({
        ...prev,
        products: [product, ...prev.products],
        auditLogs: addAudit(prev, 'PRODUCT_CREATED', `${product.sku} · ${product.name}`),
      }));
      pushToast('Produk ditambahkan', `${product.name} (${product.commissionRate}% komisi).`);
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const addCampaign = useCallback(
    (input: Omit<Campaign, 'id' | 'spent' | 'activeAffiliates' | 'conversions' | 'gmvGenerated'>) => {
      const campaign: Campaign = {
        ...input,
        id: uid('CMP'),
        spent: 0,
        activeAffiliates: 1,
        conversions: 0,
        gmvGenerated: 0,
      };
      setState((prev) => ({
        ...prev,
        campaigns: [campaign, ...prev.campaigns],
        auditLogs: addAudit(prev, 'CAMPAIGN_CREATED', campaign.name),
      }));
      pushToast('Kampanye dibuat', `${campaign.name} siap dipromosikan.`);
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const toggleCampaignStatus = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        campaigns: prev.campaigns.map((c) => {
          if (c.id !== id) return c;
          const next = c.status === 'Active' ? 'Paused' : 'Active';
          return { ...c, status: next };
        }),
      }));
      pushToast('Status kampanye diubah', undefined, 'info');
    },
    [pushToast]
  );

  const createLink = useCallback(
    (input: {
      affiliateId: string;
      brandId: string;
      productId: string;
      campaignId: string;
      marketplace: Marketplace;
      customSlug?: string;
      shareQueued?: boolean;
    }) => {
      const prod = state.products.find((p) => p.id === input.productId);
      const aff = state.passports.find((a) => a.id === input.affiliateId);
      const slugBase = (input.customSlug || `${prod?.sku || 'item'}-${aff?.avatarInitials || 'aff'}-${Math.floor(Math.random() * 90 + 10)}`)
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-|-$/g, '');
      const trackingId = `RTI-${(aff?.avatarInitials || 'CR').toUpperCase()}-${Math.floor(100 + Math.random() * 899)}`;
      const baseHost =
        input.marketplace === 'Shopee'
          ? 'https://shopee.co.id'
          : input.marketplace === 'Amazon'
            ? 'https://amazon.com/dp'
            : input.marketplace === 'Tokopedia'
              ? 'https://tokopedia.com'
              : prod?.primaryUrl || 'https://ratech.co.id';
      const destinationUrl =
        prod?.primaryUrl && input.marketplace === 'Direct'
          ? prod.primaryUrl
          : `${baseHost}/${slugBase}?aff=${trackingId}`;
      const newLink: AffiliateLink = {
        id: uid('LNK'),
        code: slugBase,
        trackingId,
        affiliateId: input.affiliateId,
        brandId: input.brandId,
        productId: input.productId,
        campaignId: input.campaignId,
        marketplace: input.marketplace,
        destinationUrl,
        shortUrl: `https://go.ratech.id/${slugBase}`,
        clicks: 0,
        uniqueClicks: 0,
        conversions: 0,
        fraudStatus: 'Clean',
        lastClickAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        shareQueued: Boolean(input.shareQueued),
      };
      setState((prev) => ({
        ...prev,
        links: [newLink, ...prev.links],
        auditLogs: addAudit(prev, 'LINK_CREATED', `${newLink.trackingId} (${newLink.marketplace})`),
      }));
      pushToast('Tracking link dibuat', newLink.shortUrl);
      return newLink;
    },
    [state.products, state.passports, pushToast, activeAffiliate, activeBrand]
  );

  const simulateLinkClick = useCallback(
    (linkId: string, burst = 1) => {
      setState((prev) => {
        const threshold = prev.settings.fraudThresholds.maxClicksPerMinute;
        const flagged = burst >= threshold;
        return {
          ...prev,
          links: prev.links.map((l) => {
            if (l.id !== linkId) return l;
            return {
              ...l,
              clicks: l.clicks + burst,
              uniqueClicks: l.uniqueClicks + (flagged ? Math.max(1, Math.floor(burst * 0.12)) : Math.max(1, Math.floor(burst * 0.85))),
              lastClickAt: new Date().toISOString(),
              fraudStatus: flagged ? 'Flagged' : l.fraudStatus,
              fraudReason: flagged
                ? `Simulasi burst ${burst} klik/menit melewati ambang batas (${threshold}/mnt).`
                : l.fraudReason,
            };
          }),
          notifications: flagged
            ? [
                {
                  id: uid('NTF'),
                  type: 'fraud',
                  title: 'Fraud Guard: Lonjakan Klik Terdeteksi',
                  body: `Burst ${burst} klik pada link ${linkId} melewati batas ${threshold} klik/mnt.`,
                  createdAt: new Date().toISOString(),
                  read: false,
                  linkTo: '/links',
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
      });
      pushToast(
        burst >= state.settings.fraudThresholds.maxClicksPerMinute ? 'Fraud Guard aktif!' : 'Klik first-party tercatat',
        burst > 1 ? `+${burst} klik disimulasikan ke tracker.` : '+1 klik organik dicatat.',
        burst >= state.settings.fraudThresholds.maxClicksPerMinute ? 'warning' : 'success'
      );
    },
    [pushToast, state.settings.fraudThresholds.maxClicksPerMinute]
  );

  const toggleLinkShareQueue = useCallback(
    (linkId: string) => {
      setState((prev) => ({
        ...prev,
        links: prev.links.map((l) => (l.id === linkId ? { ...l, shareQueued: !l.shareQueued } : l)),
      }));
      pushToast('Share queue diperbarui', undefined, 'info');
    },
    [pushToast]
  );

  const setLinkFraudStatus = useCallback(
    (linkId: string, status: FraudSeverity, reason?: string) => {
      setState((prev) => ({
        ...prev,
        links: prev.links.map((l) => (l.id === linkId ? { ...l, fraudStatus: status, fraudReason: status === 'Clean' ? undefined : reason || l.fraudReason } : l)),
        auditLogs: addAudit(prev, `FRAUD_STATUS_${status.toUpperCase()}`, linkId, status === 'Flagged' ? 'critical' : 'info'),
      }));
      pushToast(`Status Fraud Guard: ${status}`, `Link ${linkId} diperbarui.`, status === 'Clean' ? 'success' : 'warning');
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const updateCommissionStatus = useCallback(
    (commissionId: string, status: CommissionStatus, note?: string) => {
      setState((prev) => ({
        ...prev,
        commissions: prev.commissions.map((c) =>
          c.id === commissionId
            ? { ...c, status, note: note || c.note, updatedAt: new Date().toISOString() }
            : c
        ),
        auditLogs: addAudit(prev, 'COMMISSION_UPDATED', `${commissionId} → ${status}`),
      }));
      pushToast('Status komisi diperbarui', `${commissionId} sekarang ${status}.`);
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const createPayoutBatch = useCallback(
    (channel: PayoutChannel, commissionIds: string[], notes?: string) => {
      const selected = state.commissions.filter((c) => commissionIds.includes(c.id) && c.status === 'Approved' && c.amount > 0);
      if (selected.length === 0) {
        pushToast('Tidak ada komisi Approved terpilih', 'Pilih minimal satu komisi berstatus Approved.', 'warning');
        return null;
      }
      const totalAmount = selected.reduce((s, c) => s + c.amount, 0);
      const recipients = Array.from(new Set(selected.map((c) => c.affiliateId)));
      const batch: PayoutBatch = {
        id: uid('PAY'),
        batchCode: `RTI-PAY-2026-${Math.floor(10 + Math.random() * 89)}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`,
        channel,
        totalAmount,
        itemCount: selected.length,
        recipientIds: recipients,
        commissionIds: selected.map((c) => c.id),
        status: 'Processing',
        referenceNo: `${channel.slice(0, 3).toUpperCase()}-DEMO-${Math.floor(1000000 + Math.random() * 8999999)}`,
        createdAt: new Date().toISOString(),
        notes: notes || `Batch payout simulasi ke ${channel} (DEMO DATA).`,
      };
      setState((prev) => ({
        ...prev,
        payoutBatches: [batch, ...prev.payoutBatches],
        commissions: prev.commissions.map((c) =>
          selected.some((s) => s.id === c.id) ? { ...c, payoutBatchId: batch.id, updatedAt: new Date().toISOString() } : c
        ),
        auditLogs: addAudit(prev, 'PAYOUT_BATCH_CREATED', `${batch.batchCode} · ${formatIDR(totalAmount)}`),
      }));
      pushToast('Payout batch dibuat', `${batch.batchCode} (${formatIDR(totalAmount)}) via ${channel}.`);
      return batch;
    },
    [state.commissions, pushToast, activeAffiliate, activeBrand]
  );

  const settlePayoutBatch = useCallback(
    (batchId: string) => {
      setState((prev) => {
        const batch = prev.payoutBatches.find((b) => b.id === batchId);
        if (!batch) return prev;
        return {
          ...prev,
          payoutBatches: prev.payoutBatches.map((b) =>
            b.id === batchId ? { ...b, status: 'Settled', settledAt: new Date().toISOString() } : b
          ),
          commissions: prev.commissions.map((c) =>
            batch.commissionIds.includes(c.id) ? { ...c, status: 'Paid', updatedAt: new Date().toISOString() } : c
          ),
          notifications: [
            {
              id: uid('NTF'),
              type: 'payout',
              title: `Batch ${batch.batchCode} Settled`,
              body: `Simulasi pencairan ${formatIDR(batch.totalAmount)} via ${batch.channel} selesai.`,
              createdAt: new Date().toISOString(),
              read: false,
              linkTo: '/payouts',
            },
            ...prev.notifications,
          ],
          auditLogs: addAudit(prev, 'PAYOUT_BATCH_SETTLED', `${batch.batchCode} (${batch.channel})`),
        };
      });
      pushToast('Batch payout settled', 'Seluruh komisi dalam batch berubah menjadi Paid.');
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const refundTransaction = useCallback(
    (transactionId: string, reason = 'Refund manual / buyer cancellation') => {
      setState((prev) => {
        const trx = prev.transactions.find((t) => t.id === transactionId);
        if (!trx || trx.status === 'Refunded') return prev;
        const clawback: Commission = {
          id: uid('CLB'),
          transactionId: trx.id,
          orderCode: trx.orderCode,
          affiliateId: trx.affiliateId,
          brandId: trx.brandId,
          campaignId: trx.campaignId,
          amount: -Math.abs(trx.commissionAmount),
          rateApplied: trx.commissionRate,
          status: 'Clawback',
          note: `Clawback otomatis: ${reason}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          transactions: prev.transactions.map((t) => (t.id === transactionId ? { ...t, status: 'Refunded' } : t)),
          commissions: [clawback, ...prev.commissions],
          auditLogs: addAudit(prev, 'REFUND_CLAWBACK', `${trx.orderCode} (${formatIDR(clawback.amount)})`, 'warning'),
        };
      });
      pushToast('Refund & Clawback dicatat', 'Komisi pembalik (negatif) otomatis ditambahkan.', 'warning');
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const simulateWebhook = useCallback(
    (input: SimulateWebhookInput): WebhookLog => {
      const start = performance.now();
      const exists =
        state.settings.autoDeduplicateWebhooks &&
        state.webhookLogs.some((w) => w.idempotencyKey === input.idempotencyKey && w.status !== 'Rejected');

      if (exists) {
        const dupLog: WebhookLog = {
          id: uid('WH'),
          eventId: `evt_${Date.now().toString(36)}`,
          idempotencyKey: input.idempotencyKey,
          eventType: input.eventType,
          marketplace: input.marketplace,
          brandId: input.brandId,
          orderCode: input.orderCode,
          amount: input.amount,
          status: 'Deduplicated',
          payload: { ...input, note: 'Duplicate idempotency key blocked automatically' },
          receivedAt: new Date().toISOString(),
          processingMs: Math.max(4, Math.round(performance.now() - start + 5)),
        };
        setState((prev) => ({
          ...prev,
          webhookLogs: [dupLog, ...prev.webhookLogs],
          notifications: [
            {
              id: uid('NTF'),
              type: 'webhook',
              title: 'Webhook Deduplicated',
              body: `Event duplikat ${input.idempotencyKey} diblokir otomatis.`,
              createdAt: new Date().toISOString(),
              read: false,
              linkTo: '/webhooks',
            },
            ...prev.notifications,
          ],
          auditLogs: addAudit(prev, 'WEBHOOK_DEDUPLICATED', input.idempotencyKey, 'warning'),
        }));
        pushToast('Event dideduplikasi', `Idempotency key ${input.idempotencyKey} sudah pernah diproses.`, 'warning');
        return dupLog;
      }

      if (input.eventType === 'order.refunded' || input.eventType === 'order.chargeback') {
        const matchedTrx = state.transactions.find((t) => t.orderCode === input.orderCode);
        const brand = state.brands.find((b) => b.id === input.brandId);
        const clawAmount = matchedTrx ? -Math.abs(matchedTrx.commissionAmount) : -Math.round(input.amount * ((brand?.defaultCommissionRate || 12) / 100));
        const log: WebhookLog = {
          id: uid('WH'),
          eventId: `evt_${Date.now().toString(36)}`,
          idempotencyKey: input.idempotencyKey,
          eventType: input.eventType,
          marketplace: input.marketplace,
          brandId: input.brandId,
          orderCode: input.orderCode,
          amount: input.amount,
          status: 'Clawback Applied',
          payload: { ...input, clawbackAmount: clawAmount },
          receivedAt: new Date().toISOString(),
          processingMs: Math.max(18, Math.round(performance.now() - start + 42)),
        };
        setState((prev) => {
          const claw: Commission = {
            id: uid('CLB'),
            transactionId: matchedTrx?.id || 'TRX-EXT',
            orderCode: input.orderCode,
            affiliateId: matchedTrx?.affiliateId || input.affiliateId || prev.settings.activeAffiliateId,
            brandId: input.brandId,
            campaignId: matchedTrx?.campaignId || input.campaignId || prev.campaigns[0]?.id || 'CMP-001',
            amount: clawAmount,
            rateApplied: matchedTrx?.commissionRate || brand?.defaultCommissionRate || 12,
            status: 'Clawback',
            note: `Webhook ${input.eventType} (${log.id})`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          return {
            ...prev,
            webhookLogs: [log, ...prev.webhookLogs],
            transactions: prev.transactions.map((t) => (t.orderCode === input.orderCode ? { ...t, status: 'Refunded' } : t)),
            commissions: [claw, ...prev.commissions],
            notifications: [
              {
                id: uid('NTF'),
                type: 'webhook',
                title: `Clawback ${formatIDR(clawAmount)}`,
                body: `Event ${input.eventType} untuk ${input.orderCode} otomatis membalik komisi.`,
                createdAt: new Date().toISOString(),
                read: false,
                linkTo: '/webhooks',
              },
              ...prev.notifications,
            ],
            auditLogs: addAudit(prev, 'WEBHOOK_CLAWBACK', `${input.orderCode} (${formatIDR(clawAmount)})`, 'critical'),
          };
        });
        pushToast('Refund clawback diterapkan', `Komisi ${formatIDR(clawAmount)} dicatat ke ledger.`, 'warning');
        return log;
      }

      // order.paid or payout.settled
      const brand = state.brands.find((b) => b.id === input.brandId);
      const affId = input.affiliateId || state.settings.activeAffiliateId;
      const prod = state.products.find((p) => p.id === input.productId) || state.products.find((p) => p.brandId === input.brandId) || state.products[0];
      const cmp = state.campaigns.find((c) => c.id === input.campaignId) || state.campaigns.find((c) => c.brandId === input.brandId) || state.campaigns[0];
      const rate = cmp?.commissionRate || brand?.defaultCommissionRate || 12;
      const commAmount = Math.round((input.amount * rate) / 100);
      const log: WebhookLog = {
        id: uid('WH'),
        eventId: `evt_${Date.now().toString(36)}`,
        idempotencyKey: input.idempotencyKey,
        eventType: input.eventType,
        marketplace: input.marketplace,
        brandId: input.brandId,
        orderCode: input.orderCode,
        amount: input.amount,
        status: 'Processed',
        payload: { ...input, commissionCalculated: commAmount },
        receivedAt: new Date().toISOString(),
        processingMs: Math.max(15, Math.round(performance.now() - start + 34)),
      };

      setState((prev) => {
        if (input.eventType !== 'order.paid') {
          return {
            ...prev,
            webhookLogs: [log, ...prev.webhookLogs],
            auditLogs: addAudit(prev, 'WEBHOOK_PROCESSED', `${input.eventType} · ${input.orderCode}`),
          };
        }
        const trx: Transaction = {
          id: uid('TRX'),
          orderCode: input.orderCode,
          brandId: input.brandId,
          productId: prod.id,
          campaignId: cmp.id,
          affiliateId: affId,
          linkId: prev.links.find((l) => l.brandId === input.brandId)?.id || prev.links[0]?.id || 'LNK-001',
          marketplace: input.marketplace,
          grossAmount: input.amount,
          commissionRate: rate,
          commissionAmount: commAmount,
          status: 'Completed',
          buyerRegion: 'DKI Jakarta',
          createdAt: new Date().toISOString(),
          idempotencyKey: input.idempotencyKey,
        };
        const comm: Commission = {
          id: uid('COM'),
          transactionId: trx.id,
          orderCode: trx.orderCode,
          affiliateId: affId,
          brandId: input.brandId,
          campaignId: cmp.id,
          amount: commAmount,
          rateApplied: rate,
          status: 'Approved',
          note: `Masuk via Webhook Sandbox (${log.id})`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return {
          ...prev,
          webhookLogs: [log, ...prev.webhookLogs],
          transactions: [trx, ...prev.transactions],
          commissions: [comm, ...prev.commissions],
          auditLogs: addAudit(prev, 'WEBHOOK_ORDER_PAID', `${trx.orderCode} · ${formatIDR(trx.grossAmount)}`),
        };
      });
      pushToast('Webhook berhasil diproses', `${input.eventType} (${input.orderCode}) tercatat.`);
      return log;
    },
    [state, pushToast, activeAffiliate, activeBrand]
  );

  const updatePassportAvatar = useCallback(
    (affiliateId: string, dataUrl: string) => {
      setState((prev) => ({
        ...prev,
        passports: prev.passports.map((p) => (p.id === affiliateId ? { ...p, avatarDataUrl: dataUrl } : p)),
      }));
      pushToast('Foto profil diperbarui', 'Tersimpan di IndexedDB & localStorage.');
    },
    [pushToast]
  );

  const updatePassportGoal = useCallback(
    (affiliateId: string, goal: number) => {
      setState((prev) => ({
        ...prev,
        passports: prev.passports.map((p) => (p.id === affiliateId ? { ...p, monthlyGoal: Math.max(500_000, goal) } : p)),
      }));
      pushToast('Target bulanan diperbarui', formatIDR(goal));
    },
    [pushToast]
  );

  const addEndorsement = useCallback(
    (affiliateId: string, endorsement: Omit<Endorsement, 'id' | 'createdAt'>) => {
      const entry: Endorsement = { ...endorsement, id: uid('END'), createdAt: new Date().toISOString() };
      setState((prev) => ({
        ...prev,
        passports: prev.passports.map((p) =>
          p.id === affiliateId ? { ...p, endorsements: [entry, ...p.endorsements] } : p
        ),
        notifications: [
          {
            id: uid('NTF'),
            type: 'endorsement',
            title: 'Endorsement Baru Ditambahkan',
            body: `${entry.fromName} (${entry.fromOrg}) meng-endorse keahlian ${entry.skill}.`,
            createdAt: new Date().toISOString(),
            read: false,
            linkTo: '/passport',
          },
          ...prev.notifications,
        ],
      }));
      pushToast('Endorsement terkirim', `Terima kasih telah memberi rekomendasi kepada profil ini.`);
    },
    [pushToast]
  );

  const toggleAffiliateStatus = useCallback(
    (affiliateId: string) => {
      setState((prev) => ({
        ...prev,
        passports: prev.passports.map((p) =>
          p.id === affiliateId
            ? { ...p, status: p.status === 'Active' ? 'Suspended' : 'Active' }
            : p
        ),
      }));
      pushToast('Status affiliate diperbarui', undefined, 'info');
    },
    [pushToast]
  );

  const addContentBrief = useCallback(
    (input: Omit<ContentBrief, 'id' | 'updatedAt'>) => {
      const brief: ContentBrief = { ...input, id: uid('CNT'), updatedAt: new Date().toISOString() };
      setState((prev) => ({
        ...prev,
        contentBriefs: [brief, ...prev.contentBriefs],
      }));
      pushToast('Brief konten tersimpan', `${brief.title} (${brief.platform}).`);
    },
    [pushToast]
  );

  const updateContentBriefStatus = useCallback((id: string, status: ContentBrief['status']) => {
    setState((prev) => ({
      ...prev,
      contentBriefs: prev.contentBriefs.map((b) => (b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b)),
    }));
  }, []);

  const toggleHubTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      hubTasks: prev.hubTasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
  }, []);

  const addHubTask = useCallback(
    (input: Omit<HubTask, 'id' | 'done'>) => {
      setState((prev) => ({
        ...prev,
        hubTasks: [{ ...input, id: uid('TSK'), done: false }, ...prev.hubTasks],
      }));
      pushToast('Pengingat tugas ditambahkan', input.title);
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    pushToast('Semua notifikasi ditandai dibaca', undefined, 'info');
  }, [pushToast]);

  const updateSettings = useCallback(
    (partial: Partial<AffiliateOSState['settings']>) => {
      setState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
        auditLogs: addAudit(prev, 'SETTINGS_UPDATED', Object.keys(partial).join(', ')),
      }));
      pushToast('Pengaturan disimpan', 'Sinkronisasi lokal otomatis.');
    },
    [pushToast, activeAffiliate, activeBrand]
  );

  const importFullState = useCallback(
    (raw: unknown) => {
      try {
        const migrated = migrateToV4(raw);
        setState(migrated);
        pushToast('Backup JSON berhasil diimpor', `Dimigrasikan ke schemaVersion: 4 (${migrated.brands.length} brand, ${migrated.transactions.length} transaksi).`);
        return { ok: true, message: 'Data berhasil dimigrasikan ke schemaVersion: 4.' };
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Format JSON tidak valid.';
        pushToast('Gagal impor JSON', msg, 'error');
        return { ok: false, message: msg };
      }
    },
    [pushToast]
  );

  const importTransactionsCSV = useCallback(
    (rows: Array<Record<string, string>>) => {
      if (!rows.length) return 0;
      const imported: Transaction[] = rows.map((r, i) => {
        const gross = Number(String(r.grossAmount || r.amount || '500000').replace(/[^0-9.-]/g, '')) || 500000;
        const rate = Number(r.commissionRate || '12') || 12;
        return {
          id: r.id || uid('CSV'),
          orderCode: r.orderCode || `CSV-2612-${100 + i}`,
          brandId: r.brandId || state.brands[0].id,
          productId: r.productId || state.products[0].id,
          campaignId: r.campaignId || state.campaigns[0].id,
          affiliateId: r.affiliateId || state.passports[0].id,
          linkId: r.linkId || state.links[0].id,
          marketplace: (['Tokopedia', 'Shopee', 'Amazon', 'TikTok Shop', 'Direct'].includes(r.marketplace) ? r.marketplace : 'Tokopedia') as Marketplace,
          grossAmount: gross,
          commissionRate: rate,
          commissionAmount: Math.round((gross * rate) / 100),
          status: (['Completed', 'Pending', 'Refunded', 'Flagged'].includes(r.status) ? r.status : 'Completed') as Transaction['status'],
          buyerRegion: r.buyerRegion || 'DKI Jakarta',
          createdAt: r.createdAt || new Date().toISOString(),
          idempotencyKey: r.idempotencyKey || `csv-${Date.now()}-${i}`,
        };
      });
      setState((prev) => ({
        ...prev,
        transactions: [...imported, ...prev.transactions],
        auditLogs: addAudit(prev, 'CSV_IMPORTED', `${imported.length} transaksi`),
      }));
      pushToast('CSV berhasil diimpor', `${imported.length} baris transaksi ditambahkan.`);
      return imported.length;
    },
    [state.brands, state.products, state.campaigns, state.passports, state.links, pushToast, activeAffiliate, activeBrand]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = createSeedState();
    setState(fresh);
    const synced = await savePersistedState(fresh);
    setMeta(synced);
    pushToast('Demo data direset', 'Seluruh record kembali ke dataset awal Affiliate OS v4.0.', 'info');
  }, [pushToast]);

  return (
    <StoreContext.Provider
      value={{
        state,
        meta,
        hydrated,
        roleScope,
        setRoleScope,
        activeAffiliate,
        activeBrand,
        unreadNotifications,
        aiOpen,
        setAiOpen,
        toasts,
        dismissToast,
        pushToast,
        getBrand,
        getProduct,
        getCampaign,
        getAffiliate,
        getLink,
        addBrand,
        toggleBrandStatus,
        addPromo,
        addProduct,
        addCampaign,
        toggleCampaignStatus,
        createLink,
        simulateLinkClick,
        toggleLinkShareQueue,
        setLinkFraudStatus,
        updateCommissionStatus,
        createPayoutBatch,
        settlePayoutBatch,
        refundTransaction,
        simulateWebhook,
        updatePassportAvatar,
        updatePassportGoal,
        addEndorsement,
        toggleAffiliateStatus,
        addContentBrief,
        updateContentBriefStatus,
        toggleHubTask,
        addHubTask,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        importFullState,
        importTransactionsCSV,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
