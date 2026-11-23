interface Props {
  label: string;
  value: string | number;
  note?: string;
  tone?: 'blue' | 'green' | 'amber' | 'red';
}

export function KpiCard({ label, value, note, tone }: Props) {
  return (
    <div className="kpi" data-tone={tone}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {note && <div className="kpi-note">{note}</div>}
    </div>
  );
}
