export type RoleScope = 'affiliate' | 'brand' | 'admin';

export type Marketplace = 'Tokopedia' | 'Shopee' | 'Amazon' | 'TikTok Shop' | 'Direct';

export type CommissionStatus = 'Pending' | 'Approved' | 'Paid' | 'Clawback';

export type TransactionStatus = 'Completed' | 'Pending' | 'Refunded' | 'Flagged';

export type PayoutChannel = 'DANA' | 'GoPay' | 'BCA' | 'Mandiri' | 'BRI';

export type PayoutStatus = 'Draft' | 'Processing' | 'Settled';

export type FraudSeverity = 'Clean' | 'Watch' | 'Flagged';

export type ContentPlatform = 'TikTok' | 'Instagram' | 'Threads' | 'YouTube Shorts';

export interface Brand {
  id: string;
  name: string;
  category: string;
  city: string;
  contactEmail: string;
  website: string;
  defaultCommissionRate: number; // %
  tier: 'Enterprise' | 'Growth' | 'Verified';
  status: 'Active' | 'Paused';
  totalGmv: number;
  logoInitials: string;
  accentColor: string;
  description: string;
  joinedAt: string;
}

export interface Product {
  id: string;
  sku: string;
  brandId: string;
  name: string;
  category: string;
  price: number;
  commissionRate: number; // %
  boostRate: number; // extra % from promo
  stockStatus: 'In Stock' | 'Low Stock' | 'Pre-Order';
  marketplaces: Marketplace[];
  primaryUrl: string;
  totalSales: number;
  rating: number;
  imageGradient: string;
}

export interface Campaign {
  id: string;
  brandId: string;
  name: string;
  objective: 'Conversion' | 'Launch' | 'Seasonal' | 'Retention';
  status: 'Active' | 'Scheduled' | 'Paused' | 'Ended';
  commissionRate: number; // %
  bonusPool: number;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
  activeAffiliates: number;
  conversions: number;
  gmvGenerated: number;
  featuredProductIds: string[];
}

export interface Endorsement {
  id: string;
  fromName: string;
  fromRole: string;
  fromOrg: string;
  message: string;
  skill: string;
  createdAt: string;
}

export interface CompletedTrack {
  id: string;
  title: string;
  issuer: string;
  completedAt: string;
  score: number;
}

export interface AffiliatePassport {
  id: string;
  handle: string;
  fullName: string;
  headline: string;
  city: string;
  email: string;
  tier: 'Platinum' | 'Gold' | 'Silver' | 'Rising';
  verified: boolean;
  avatarDataUrl: string | null;
  avatarInitials: string;
  avatarColor: string;
  guilds: string[];
  specialties: string[];
  platforms: ContentPlatform[];
  followersTotal: number;
  conversionRate: number; // %
  trustScore: number; // 0-100
  lifetimeGmv: number;
  lifetimeCommission: number;
  monthlyRevenue: number;
  monthlyGoal: number;
  leaguePoints: number;
  payoutChannel: PayoutChannel;
  payoutAccountMasked: string;
  status: 'Active' | 'Suspended' | 'Review';
  bio: string;
  completedTracks: CompletedTrack[];
  endorsements: Endorsement[];
  joinedAt: string;
}

export interface AffiliateLink {
  id: string;
  code: string;
  trackingId: string;
  affiliateId: string;
  brandId: string;
  productId: string;
  campaignId: string;
  marketplace: Marketplace;
  destinationUrl: string;
  shortUrl: string;
  clicks: number;
  uniqueClicks: number;
  conversions: number;
  fraudStatus: FraudSeverity;
  fraudReason?: string;
  lastClickAt: string;
  createdAt: string;
  shareQueued: boolean;
}

export interface Transaction {
  id: string;
  orderCode: string;
  brandId: string;
  productId: string;
  campaignId: string;
  affiliateId: string;
  linkId: string;
  marketplace: Marketplace;
  grossAmount: number;
  commissionRate: number;
  commissionAmount: number;
  status: TransactionStatus;
  buyerRegion: string;
  createdAt: string;
  idempotencyKey: string;
}

export interface Commission {
  id: string;
  transactionId: string;
  orderCode: string;
  affiliateId: string;
  brandId: string;
  campaignId: string;
  amount: number; // negative for clawback
  rateApplied: number;
  status: CommissionStatus;
  payoutBatchId?: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayoutBatch {
  id: string;
  batchCode: string;
  channel: PayoutChannel;
  totalAmount: number;
  itemCount: number;
  recipientIds: string[];
  commissionIds: string[];
  status: PayoutStatus;
  referenceNo: string;
  createdAt: string;
  settledAt?: string;
  notes: string;
}

export interface WebhookLog {
  id: string;
  eventId: string;
  idempotencyKey: string;
  eventType: 'order.paid' | 'order.refunded' | 'order.chargeback' | 'payout.settled';
  marketplace: Marketplace;
  brandId: string;
  orderCode: string;
  amount: number;
  status: 'Processed' | 'Deduplicated' | 'Clawback Applied' | 'Rejected';
  payload: Record<string, unknown>;
  receivedAt: string;
  processingMs: number;
}

export interface PromoBroadcast {
  id: string;
  brandId: string;
  title: string;
  code: string;
  commissionBoost: number; // extra %
  expiresAt: string;
  audience: 'All Affiliates' | 'Gold & Platinum' | 'League Top 20' | 'New Creators';
  status: 'Live' | 'Scheduled' | 'Expired';
  message: string;
  sentCount: number;
  createdAt: string;
}

export interface ContentBrief {
  id: string;
  title: string;
  brandId: string;
  productId: string;
  platform: ContentPlatform;
  status: 'Draft' | 'Ready' | 'Published';
  hook: string;
  script: string;
  cta: string;
  durationSec: number;
  tags: string[];
  updatedAt: string;
}

export interface HubTask {
  id: string;
  title: string;
  dueLabel: string;
  priority: 'High' | 'Medium' | 'Low';
  category: 'Content' | 'Link' | 'Promo' | 'Payout';
  done: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'payout' | 'promo' | 'fraud' | 'endorsement' | 'webhook' | 'league';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  linkTo?: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: RoleScope;
  action: string;
  target: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface FraudThresholds {
  maxClicksPerMinute: number;
  minConversionTimeSec: number;
  autoFlagSelfReferral: boolean;
  minTrustScoreForAutoPayout: number;
}

export interface AppSettings {
  workspaceName: string;
  legalEntity: string;
  defaultRole: RoleScope;
  activeAffiliateId: string;
  activeBrandId: string;
  currency: 'IDR';
  autoDeduplicateWebhooks: boolean;
  demoModeBanner: boolean;
  fraudThresholds: FraudThresholds;
}

export interface AffiliateOSState {
  schemaVersion: 4;
  exportedAt?: string;
  lastUpdatedAt: string;
  settings: AppSettings;
  brands: Brand[];
  products: Product[];
  campaigns: Campaign[];
  passports: AffiliatePassport[];
  links: AffiliateLink[];
  transactions: Transaction[];
  commissions: Commission[];
  payoutBatches: PayoutBatch[];
  webhookLogs: WebhookLog[];
  promos: PromoBroadcast[];
  contentBriefs: ContentBrief[];
  hubTasks: HubTask[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
}

export interface PersistenceMeta {
  backend: 'IndexedDB + localStorage' | 'localStorage' | 'Memory';
  lastSyncedAt: string;
  byteSize: number;
  schemaVersion: number;
  healthy: boolean;
}
