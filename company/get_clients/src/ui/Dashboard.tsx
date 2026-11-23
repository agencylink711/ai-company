import { useState } from 'react';
import type { AppEvent, Lead, StoreStats, WorkerStatus } from '../lib/types';
import { KpiCard } from './KpiCard';
import { LeadTable } from './LeadTable';
import { RampChart } from './RampChart';

const SECTIONS = ['Overview', 'Email', 'Calls', 'Pipeline', 'Leads (sheet)', 'Markets', 'Health & Issues', 'Bots', 'Presentation'] as const;
type Section = (typeof SECTIONS)[number];

interface Props {
  leads: Lead[];
  stats: StoreStats;
  events: AppEvent[];
  workers: WorkerStatus[];
  onRefresh: () => void;
}

export function Dashboard({ leads, stats, events, workers, onRefresh }: Props) {
  const [section, setSection] = useState<Section>('Overview');
  const [approvalId, setApprovalId] = useState<string | null>(null);
  const [presentation, setPresentation] = useState<Lead[] | null>(null);

  async function showPresentation() {
    const res = await fetch('/api/presentation');
    setPresentation((await res.json()) as Lead[]);
  }

  async function send() {
    if (!approvalId) return;
    await fetch('/api/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approvalId }),
    });
    setApprovalId(null);
    onRefresh();
  }

  const kpis = (
    <div className="kpis">
      <KpiCard label="Leads found" value={stats.leadsFound} note="Frankfurt + 50 km" />
      <KpiCard label="Verified emails" value={stats.verifiedEmails} note="MX checked" tone="blue" />
      <KpiCard label="Day-1 batch ready" value={stats.readyBatch} note="cap 20" tone="green" />
      <KpiCard label="Emails sent" value={stats.emailsSent} tone="blue" />
      <KpiCard label="Reply rate" value={`${Math.round(stats.replyRate * 100)}%`} />
      <KpiCard label="Positive rate" value={`${Math.round(stats.positiveRate * 100)}%`} tone="green" />
      <KpiCard label="Calls booked" value={stats.callsBooked} />
      <KpiCard label="Demo sites built" value={stats.demosBuilt} />
    </div>
  );

  return (
    <main className="main">
      <h1 className="page-title">Outreach Command Center</h1>
      <p className="page-sub">RunKilo UG · local-first · nothing is sent before you approve the batch.</p>

      <nav className="nav" aria-label="Dashboard sections" style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 }}>
        {SECTIONS.map((s) => (
          <button key={s} aria-current={section === s ? 'page' : undefined} onClick={() => {
            setSection(s);
            if (s === 'Presentation') void showPresentation();
          }}>{s}</button>
        ))}
      </nav>

      {(section === 'Overview' || section === 'Email' || section === 'Pipeline') && kpis}
      {section === 'Overview' && <RampChart sentToday={stats.emailsSent} />}

      {section === 'Email' && (
        <div className="card">
          <h3>Email operations</h3>
          <p style={{ color: 'var(--muted)' }}>Send gate: approved batch only. Approve leads in the Leads sheet, then send.</p>
          {approvalId && (
            <div className="gate">
              Batch <strong>{approvalId}</strong> approved.
              <button className="btn" style={{ marginLeft: 12 }} onClick={send}>Send approved batch</button>
            </div>
          )}
        </div>
      )}

      {section === 'Calls' && (
        <div className="card"><h3>Calls</h3><p style={{ color: 'var(--muted)' }}>
          Phone numbers are stored for the secretary. Calls happen only after email contact. Calls booked: {stats.callsBooked}.
        </p></div>
      )}

      {section === 'Markets' && (
        <div className="card"><h3>Markets</h3>
          <table><thead><tr><th>City / industry</th><th className="num">Leads</th></tr></thead><tbody>
            {[...new Set(leads.map((l) => `${l.city} · ${l.industry}`))].map((key) => (
              <tr key={key}><td>{key}</td><td className="num">{leads.filter((l) => `${l.city} · ${l.industry}` === key).length}</td></tr>
            ))}
          </tbody></table>
        </div>
      )}

      {section === 'Health & Issues' && (
        <div className="card"><h3>Health &amp; Issues</h3>
          <p style={{ color: 'var(--muted)' }}>Leads missing a verified published email: {leads.filter((l) => !l.emailVerified).length}.</p>
          <p style={{ color: 'var(--muted)' }}>Bounce gate: under 2%. Spam warnings: {events.filter((e) => e.type === 'spam').length}.</p>
        </div>
      )}

      {section === 'Bots' && (
        <div className="card"><h3>Bots</h3>
          <table><thead><tr><th>Worker</th><th>Last run</th><th>Last result</th></tr></thead><tbody>
            {workers.map((w) => <tr key={w.name}><td>{w.name}</td><td>{w.lastRun ?? 'never'}</td><td>{w.lastResult}</td></tr>)}
          </tbody></table>
        </div>
      )}

      {section === 'Presentation' && (
        <div className="card"><h3>Presentation view — PII redacted</h3>
          {presentation ? (
            <div className="table-wrap"><table><thead><tr><th>Business</th><th>City</th><th>Industry</th><th className="num">Score</th><th>Phone</th><th>Email</th></tr></thead><tbody>
              {presentation.map((l) => <tr key={l.leadId}><td>{l.businessName}</td><td>{l.city}</td><td>{l.industry}</td><td className="num">{l.score}</td><td>{l.phone}</td><td>{l.email}</td></tr>)}
            </tbody></table></div>
          ) : <div className="empty">Loading redacted view…</div>}
        </div>
      )}

      {(section === 'Leads (sheet)' || section === 'Pipeline' || section === 'Overview') && (
        <LeadTable leads={leads} onApproved={(id) => setApprovalId(id)} />
      )}

      {section === 'Overview' && (
        <div className="card"><h3>Recent activity</h3>
          {events.slice(-8).reverse().map((e, i) => <div key={i} style={{ color: 'var(--muted)', padding: '3px 0' }}>
            <span className="badge">{e.type}</span> {e.message}
          </div>)}
          {events.length === 0 && <div className="empty">No activity yet.</div>}
        </div>
      )}
    </main>
  );
}
