import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { AppEvent, Lead, Store, StoreStats } from './types';

interface StoredEvent extends AppEvent {
  timestamp: string;
}

export function openStore(path = 'data/outreach.db'): Store {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);

  db.exec(`
    CREATE TABLE IF NOT EXISTS leads (
      leadId TEXT PRIMARY KEY,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL
    );
  `);

  const readLeads = (): Lead[] =>
    (db.prepare('SELECT data FROM leads').all() as Array<{ data: string }>).map(
      (row) => JSON.parse(row.data) as Lead,
    );

  const upsertLeads: Store['upsertLeads'] = (leads) => {
    const stmt = db.prepare(
      'INSERT INTO leads (leadId, data) VALUES (?, ?) ON CONFLICT(leadId) DO UPDATE SET data = excluded.data',
    );
    let inserted = 0;
    let updated = 0;
    for (const lead of leads) {
      const exists = db.prepare('SELECT 1 FROM leads WHERE leadId = ?').get(lead.leadId);
      stmt.run(lead.leadId, JSON.stringify(lead));
      if (exists) updated += 1;
      else inserted += 1;
    }
    return { inserted, updated };
  };

  const listLeads: Store['listLeads'] = (filter) => {
    const rows = readLeads();
    if (!filter) return rows;
    return rows.filter((lead) =>
      Object.entries(filter).every(([key, value]) => {
        const actual = (lead as unknown as Record<string, unknown>)[key];
        if (value === undefined) return true;
        return actual === value;
      }),
    );
  };

  const getLead: Store['getLead'] = (id) => {
    const row = db.prepare('SELECT data FROM leads WHERE leadId = ?').get(id) as
      | { data: string }
      | undefined;
    return row ? (JSON.parse(row.data) as Lead) : undefined;
  };

  const updateLead: Store['updateLead'] = (id, patch) => {
    const current = getLead(id);
    if (!current) return;
    upsertLeads([{ ...current, ...patch, leadId: id }]);
  };

  const setConfig: Store['setConfig'] = (key, value) => {
    db.prepare(
      'INSERT INTO config (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    ).run(key, value);
  };

  const getConfig: Store['getConfig'] = (key) => {
    const row = db.prepare('SELECT value FROM config WHERE key = ?').get(key) as
      | { value: string }
      | undefined;
    return row?.value;
  };

  const appendEvent: Store['appendEvent'] = (event) => {
    const stored: StoredEvent = { ...event, timestamp: event.timestamp ?? new Date().toISOString() };
    db.prepare('INSERT INTO events (data) VALUES (?)').run(JSON.stringify(stored));
  };

  const listEvents: Store['listEvents'] = () =>
    (db.prepare('SELECT data FROM events ORDER BY id').all() as Array<{ data: string }>).map(
      (row) => JSON.parse(row.data) as AppEvent,
    );

  const getStats: Store['getStats'] = () => {
    const leads = readLeads();
    const events = listEvents();
    const sent = events.filter((e) => e.type === 'email:sent').length;
    const replies = events.filter((e) => e.type === 'reply').length;
    const positive = events.filter((e) => e.type === 'reply' && e.sentiment === 'positive').length;
    const byStatus: Record<string, number> = {};
    for (const lead of leads) byStatus[lead.status] = (byStatus[lead.status] ?? 0) + 1;
    const stats: StoreStats = {
      leadsFound: leads.length,
      verifiedEmails: leads.filter((l) => l.emailVerified).length,
      readyBatch: leads.filter((l) => l.status === 'ready').length,
      emailsSent: sent,
      smsSent: events.filter((e) => e.type === 'sms:sent').length,
      replyRate: sent ? replies / sent : 0,
      positiveRate: replies ? positive / replies : 0,
      callsBooked: leads.filter((l) => l.callsBooked).length,
      demosBuilt: leads.filter((l) => l.demoBuilt).length,
      byStatus,
    };
    return stats;
  };

  return {
    upsertLeads,
    listLeads,
    getLead,
    updateLead,
    setConfig,
    getConfig,
    appendEvent,
    listEvents,
    getStats,
    close: () => db.close(),
  };
}
