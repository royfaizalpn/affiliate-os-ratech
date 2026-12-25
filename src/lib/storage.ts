import { AffiliateOSState, PersistenceMeta } from '../types/schema';
import { createSeedState } from '../data/seed';

const DB_NAME = 'ratech_affiliate_os_v4';
const DB_VERSION = 1;
const STORE_NAME = 'workspace';
const STATE_KEY = 'affiliate_os_state';
const LS_KEY = 'ratech_affiliate_os_v4_state';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      return reject(new Error('IndexedDB unavailable'));
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
  });
}

async function readIDB(): Promise<AffiliateOSState | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as AffiliateOSState) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function writeIDB(state: AffiliateOSState): Promise<boolean> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, STATE_KEY);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    return false;
  }
}

function readLS(): AffiliateOSState | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AffiliateOSState;
  } catch {
    return null;
  }
}

function writeLS(state: AffiliateOSState): number {
  try {
    const serialized = JSON.stringify(state);
    localStorage.setItem(LS_KEY, serialized);
    return serialized.length;
  } catch {
    return 0;
  }
}

/**
 * Migrate any legacy v1/v2/v3 or merchant-labeled payload into v4 schema.
 */
export function migrateToV4(raw: unknown): AffiliateOSState {
  const seed = createSeedState();
  if (!raw || typeof raw !== 'object') return seed;
  const obj = raw as Record<string, unknown>;

  // Replace legacy "merchants" key with "brands"
  const rawBrands = Array.isArray(obj.brands)
    ? obj.brands
    : Array.isArray(obj.merchants)
      ? obj.merchants
      : seed.brands;

  const normalizeBrandRef = <T extends Record<string, unknown>>(item: T): T => {
    if ('merchantId' in item && !('brandId' in item)) {
      return { ...item, brandId: item.merchantId } as T;
    }
    return item;
  };

  const products = Array.isArray(obj.products)
    ? obj.products.map((p) => normalizeBrandRef(p as Record<string, unknown>))
    : seed.products;
  const campaigns = Array.isArray(obj.campaigns)
    ? obj.campaigns.map((c) => normalizeBrandRef(c as Record<string, unknown>))
    : seed.campaigns;
  const links = Array.isArray(obj.links)
    ? obj.links.map((l) => normalizeBrandRef(l as Record<string, unknown>))
    : seed.links;
  const transactions = Array.isArray(obj.transactions)
    ? obj.transactions.map((t) => normalizeBrandRef(t as Record<string, unknown>))
    : seed.transactions;
  const commissions = Array.isArray(obj.commissions)
    ? obj.commissions.map((c) => normalizeBrandRef(c as Record<string, unknown>))
    : seed.commissions;
  const webhookLogs = Array.isArray(obj.webhookLogs)
    ? obj.webhookLogs.map((w) => normalizeBrandRef(w as Record<string, unknown>))
    : seed.webhookLogs;
  const promos = Array.isArray(obj.promos)
    ? obj.promos.map((p) => normalizeBrandRef(p as Record<string, unknown>))
    : seed.promos;
  const contentBriefs = Array.isArray(obj.contentBriefs)
    ? obj.contentBriefs.map((b) => normalizeBrandRef(b as Record<string, unknown>))
    : seed.contentBriefs;

  const mergedSettings = {
    ...seed.settings,
    ...(typeof obj.settings === 'object' && obj.settings ? obj.settings : {}),
    fraudThresholds: {
      ...seed.settings.fraudThresholds,
      ...(typeof obj.settings === 'object' &&
      obj.settings &&
      typeof (obj.settings as Record<string, unknown>).fraudThresholds === 'object'
        ? ((obj.settings as Record<string, unknown>).fraudThresholds as Record<string, unknown>)
        : {}),
    },
  };

  return {
    schemaVersion: 4,
    lastUpdatedAt: new Date().toISOString(),
    settings: mergedSettings as AffiliateOSState['settings'],
    brands: rawBrands as AffiliateOSState['brands'],
    products: products as AffiliateOSState['products'],
    campaigns: campaigns as AffiliateOSState['campaigns'],
    passports: (Array.isArray(obj.passports) ? obj.passports : seed.passports) as AffiliateOSState['passports'],
    links: links as AffiliateOSState['links'],
    transactions: transactions as AffiliateOSState['transactions'],
    commissions: commissions as AffiliateOSState['commissions'],
    payoutBatches: (Array.isArray(obj.payoutBatches) ? obj.payoutBatches : seed.payoutBatches) as AffiliateOSState['payoutBatches'],
    webhookLogs: webhookLogs as AffiliateOSState['webhookLogs'],
    promos: promos as AffiliateOSState['promos'],
    contentBriefs: contentBriefs as AffiliateOSState['contentBriefs'],
    hubTasks: (Array.isArray(obj.hubTasks) ? obj.hubTasks : seed.hubTasks) as AffiliateOSState['hubTasks'],
    notifications: (Array.isArray(obj.notifications) ? obj.notifications : seed.notifications) as AffiliateOSState['notifications'],
    auditLogs: (Array.isArray(obj.auditLogs) ? obj.auditLogs : seed.auditLogs) as AffiliateOSState['auditLogs'],
  };
}

export async function loadPersistedState(): Promise<{ state: AffiliateOSState; meta: PersistenceMeta }> {
  const idbData = await readIDB();
  const lsData = readLS();
  const source = idbData || lsData;
  const state = source ? migrateToV4(source) : createSeedState();
  const byteSize = writeLS(state);
  const idbOk = await writeIDB(state);
  return {
    state,
    meta: {
      backend: idbOk ? 'IndexedDB + localStorage' : byteSize > 0 ? 'localStorage' : 'Memory',
      lastSyncedAt: new Date().toISOString(),
      byteSize: byteSize || JSON.stringify(state).length,
      schemaVersion: 4,
      healthy: true,
    },
  };
}

export async function savePersistedState(state: AffiliateOSState): Promise<PersistenceMeta> {
  const stamped: AffiliateOSState = { ...state, schemaVersion: 4, lastUpdatedAt: new Date().toISOString() };
  const byteSize = writeLS(stamped);
  const idbOk = await writeIDB(stamped);
  return {
    backend: idbOk ? 'IndexedDB + localStorage' : byteSize > 0 ? 'localStorage' : 'Memory',
    lastSyncedAt: stamped.lastUpdatedAt,
    byteSize: byteSize || JSON.stringify(stamped).length,
    schemaVersion: 4,
    healthy: true,
  };
}

export function exportStateAsJSON(state: AffiliateOSState): string {
  return JSON.stringify(
    {
      ...state,
      schemaVersion: 4,
      exportedAt: new Date().toISOString(),
      _note: 'Affiliate OS by RATECH v4 backup (DEMO DATA local export)',
    },
    null,
    2
  );
}

// RFC 4180 CSV helpers
function escapeCSV(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function rowsToCSV(rows: Array<Record<string, unknown>>, headers?: string[]): string {
  if (rows.length === 0 && (!headers || headers.length === 0)) return '';
  const cols = headers && headers.length > 0 ? headers : Object.keys(rows[0]);
  const lines = [cols.map(escapeCSV).join(',')];
  for (const row of rows) {
    lines.push(cols.map((c) => escapeCSV(row[c])).join(','));
  }
  return lines.join('\r\n');
}

export function parseCSV(text: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && next === '\n') i++;
      row.push(cur);
      if (row.some((cell) => cell.trim() !== '')) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  row.push(cur);
  if (row.some((cell) => cell.trim() !== '')) rows.push(row);

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((vals) => {
    const rec: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rec[h] = (vals[idx] ?? '').trim();
    });
    return rec;
  });
}
