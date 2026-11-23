import { useMemo, useState } from 'react';
import type { Lead } from '../lib/types';

interface Props {
  leads: Lead[];
  onApproved?: (approvalId: string) => void;
}

const COLUMNS: Array<{ key: keyof Lead; label: string; num?: boolean }> = [
  { key: 'leadId', label: 'Lead ID' },
  { key: 'dateFound', label: 'Date Found' },
  { key: 'businessName', label: 'Business Name' },
  { key: 'niche', label: 'Niche' },
  { key: 'city', label: 'City' },
  { key: 'state', label: 'State' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'websiteUrl', label: 'Website URL' },
  { key: 'websiteStatus', label: 'Website Status' },
  { key: 'googleRating', label: 'Google Rating', num: true },
  { key: 'reviewCount', label: 'Review Count', num: true },
  { key: 'googleMapsUrl', label: 'Google Maps URL' },
  { key: 'notesForCopywriter', label: 'Notes for Copywriter' },
  { key: 'offerAngle', label: 'Offer Angle' },
  { key: 'emailSubject', label: 'Email Subject' },
  { key: 'emailBody', label: 'Email Body' },
  { key: 'smsText', label: 'SMS Text' },
  { key: 'followUpEmail', label: 'Follow-up Email' },
  { key: 'followUpSms', label: 'Follow-up SMS' },
  { key: 'score', label: 'Score', num: true },
  { key: 'group', label: 'Group' },
  { key: 'status', label: 'Status' },
];

const cell = (lead: Lead, key: keyof Lead): string => {
  const value = lead[key];
  if (value === undefined || value === null || value === '') return '—';
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

export function LeadTable({ leads, onApproved }: Props) {
  const [search, setSearch] = useState('');
  const [niche, setNiche] = useState('all');
  const [status, setStatus] = useState('all');
  const [website, setWebsite] = useState('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Lead | null>(null);

  const niches = useMemo(() => [...new Set(leads.map((l) => l.niche))].sort(), [leads]);
  const rows = useMemo(
    () => leads.filter((l) => {
      const q = search.toLowerCase();
      return (!q || `${l.businessName} ${l.city} ${l.phone ?? ''} ${l.email ?? ''} ${l.address ?? ''}`.toLowerCase().includes(q))
        && (niche === 'all' || l.niche === niche)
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
    <div className="card sheet-card">
      <h3>Leads (sheet) <span className="badge">{rows.length} of {leads.length}</span></h3>
      <div className="filters">
        <input aria-label="Search leads" placeholder="Business, area, phone, address…" value={search} onChange={(e) => setSearch(e.target.value)} />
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
      <div className="table-wrap sheet-scroll">
        <table className="sheet-table">
          <thead><tr>
            <th className="sticky-col sticky-check" aria-label="Select" />
            {COLUMNS.map((c) => <th key={c.key} className={`${['leadId', 'dateFound', 'businessName'].includes(String(c.key)) ? 'sticky-col' : ''} ${c.num ? 'num' : ''}`}>{c.label}</th>)}
          </tr></thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.leadId} onClick={() => setDetail(l)}>
                <td className="sticky-col sticky-check"><input type="checkbox" aria-label={`Select ${l.businessName}`} checked={selected.has(l.leadId)} onClick={(e) => e.stopPropagation()} onChange={() => toggle(l.leadId)} /></td>
                {COLUMNS.map((c) => (
                  <td key={c.key} className={`${['leadId', 'dateFound', 'businessName'].includes(String(c.key)) ? 'sticky-col' : ''} ${c.num ? 'num' : ''}`}>
                    {c.key === 'group'
                      ? <span className="badge" data-tone={l.group === 'work' ? 'green' : l.group === 'convert' ? 'amber' : 'red'}>{l.group}</span>
                      : cell(l, c.key)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty">No leads yet. Ask the manager: "find roofers in Frankfurt".</div>}
      </div>
      {detail && (
        <div className="detail">
          <strong>{detail.businessName}</strong> · {detail.city} · {detail.niche}
          <pre>{`Address: ${detail.address ?? '—'}\nPhone: ${detail.phone ?? '—'}\nEmail: ${detail.email ?? '—'}\nWebsite: ${detail.websiteUrl ?? '—'}\nGoogle Maps: ${detail.googleMapsUrl ?? '—'}\nRating: ${detail.googleRating ?? '—'} (${detail.reviewCount ?? 0} reviews)\nNotes: ${detail.notesForCopywriter ?? '—'}\nSubject: ${detail.emailSubject ?? '—'}\nEmail: ${detail.emailBody ?? '—'}\nSMS: ${detail.smsText ?? '—'}`}</pre>
          <button className="btn ghost" onClick={() => setDetail(null)}>Close</button>
        </div>
      )}
    </div>
  );
}
