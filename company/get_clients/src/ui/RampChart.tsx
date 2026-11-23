const CAPS = [20, 40, 60, 80, 100] as const;

interface Props {
  sentToday: number;
}

export function RampChart({ sentToday }: Props) {
  return (
    <div className="card">
      <h3>Daily emails vs ramp cap</h3>
      <div className="ramp">
        {CAPS.map((cap, i) => (
          <div className="ramp-col" key={cap}>
            <small>Week {i + 1}</small>
            <strong>{cap}/day</strong>
            <small>{i === 0 ? 'start' : 'bounce <2%, no spam'}</small>
          </div>
        ))}
      </div>
      <div className="gate">Sent today: {sentToday}. Gate to step up: bounce rate under 2% and no spam warnings.</div>
    </div>
  );
}
