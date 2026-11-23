import { useMemo, useState } from 'react';
import type { Lead } from '../lib/types';

interface Props {
  leads: Lead[];
  onApproved?: (approvalId: string) => void;
}

export function LeadTable({ leads, onApproved }: Props) {
  const [search, setSearch] = useState('');
  const [niche, setNiche] = useState('all');
  const [status, setStatus] = useState('all');
  const [website, setWebsite] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Lead | null>(null);

  const niches = useMemo(() => [...new Set(leads.map((l) => l.industry))].sort(), [leads]);
  const rows = useMemo(
    () => leads.filter((l) => {
      const q = search.toLowerCase();
      return (!q || `${l.businessName} ${l.city} ${l.phone ?? ''} ${l.email ?? ''}`.toLowerCase().includes(q))
        && (niche === 'all' || l.industry === niche)
        && (status === 'all' || l.status === status)
        && (website === 'all' || l.websiteStatus === website);
    }),
    [leads, search, niche, status, website],
  );

  async function approve() {
    const res = await fetch('/api/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leadIds: [...selected] }),
    });
    const body = (await res.json()) as { approvalId: string };
    onApproved?.(body.approvalId);
  }

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  return (
    <div className="card">
      <h3>Leads (sheet) <span className="badge">{rows.length} of {leads.length}</span></h3>
      <div className="filters">
        <input aria-label="Search leads" placeholder="Business, area, phone…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select aria-label="Niche" value={niche} onChange={(e) => setNiche(e.target.value)}>
          <option value="all">All niches</option>
          {niches.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {[...new Set(leads.map((l) => l.status))].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select aria-label="Website status" value={website} onChange={(e) => setWebsite(e.target.value)}>
          <option value="all">Any website</option>
          {['none', 'broken', 'social-only', 'outdated', 'weak', 'has-site'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <button className="btn" onClick={approve} disabled={selected.size === 0}>Approve {selected.size || ''}</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th aria-label="Select" /><th>Lead ID</th><th>Business</th><th>City</th><th>Phone</th><th>Email</th>
            <th>Status</th><th className="num">Score</th><th>Group</th><th>Website</th>
          </tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.leadId} onClick={() => setDetail(l)}>
                <td><input type="checkbox" aria-label={`Select ${l.businessName}`} checked={selected.has(l.leadId)} onClick={(e) => e.stopPropagation()} onChange={() => toggle(l.leadId)} /></td>
                <td>{l.leadId}</td><td>{l.businessName}</td><td>{l.city}</td>
                <td>{l.phone ?? '—'}</td><td>{l.email ?? '—'}</td>
                <td>{l.status}</td><td className="num">{l.score}</td>
                <td><span className="badge" data-tone={l.group === 'work' ? 'green' : l.group === 'convert' ? 'amber' : 'red'}>{l.group}</span></td>
                <td>{l.websiteStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty">No leads yet. Ask the manager: "find roofers in Frankfurt".</div>}
      </div>
      {detail && (
        <div className="detail">
          <strong>{detail.businessName}</strong> · {detail.city} · {detail.industry}
          <pre>{`Email: ${detail.emailBody ?? 'not written yet'}\nSMS (stored, not sent): ${detail.smsText ?? '—'}\nFollow-up: ${detail.followUpEmail ?? '—'}\nSource: ${detail.emailSourceUrl ?? '—'}\nReason: ${detail.reason ?? '—'}`}</pre>
          <button className="btn ghost" onClick={() => setDetail(null)}>Close</button>
        </div>
      )}
    </div>
  );
}
