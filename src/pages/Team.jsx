import Photo from '../components/Photo';
import { Pill } from '../components/ui';
import { TEAM_BG } from '../lib/themes';

export default function Team({ D }) {
  return (
    <main className="page">
      <h1 className="h-display" style={{ marginBottom: 12 }}>Meet the team</h1>
      <p className="lead" style={{ maxWidth: '40em', marginBottom: 32 }}>The IO &amp; Co. team behind the Inside-Out Leadership Toolkit.</p>
      <div className="grid" style={{ '--min': '300px', '--gap': '24px' }}>
        {(D.team || []).map((m, i) => (
          <article key={m.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ width: 170, height: 170, margin: '28px 28px 0', borderRadius: '50%', overflow: 'hidden', background: TEAM_BG[i % 3] }}>
              <Photo circle slot={`team-${m.id}`} src={m.src ? '/' + m.src : ''} alt={`Photo of ${m.name}`} />
            </div>
            <div className="stack" style={{ padding: '20px 28px 30px', '--gap': '10px' }}>
              <h2 className="h-2">{m.name}</h2>
              <Pill tone="peach" style={{ padding: '6px 13px' }}>{m.role}</Pill>
              <p style={{ fontSize: 15.5, lineHeight: 1.65, color: 'var(--muted)', marginTop: 4, whiteSpace: 'pre-line' }}>{m.bio}</p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
