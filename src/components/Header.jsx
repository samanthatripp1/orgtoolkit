import { Button } from './ui';

const NAV = [
  ['Overview', 'home'],
  ['Assessment', 'assess'],
  ['My results', 'results'],
  ['Grow skills', 'themes'],
  ['Org health', 'org'],
  ['Meet the team', 'people'],
  ['References', 'refs'],
];

export default function Header({ view, go, onPresent, onCoach }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button type="button" className="brand" onClick={() => go('home')}>
          <span className="brand__mark" />
          <span className="brand__name">Larkspur</span>
          <span className="brand__sub">with IO &amp; Co.</span>
        </button>
        <nav className="nav" aria-label="Main">
          {NAV.map(([label, key]) => {
            const active = view === key || (key === 'themes' && view === 'theme');
            return (
              <button
                key={key}
                type="button"
                className={'nav__item' + (active ? ' is-on' : '')}
                aria-current={active ? 'page' : undefined}
                onClick={() => go(key, key === 'assess' ? { mode: null, memberDone: false } : {})}
              >
                {label}
              </button>
            );
          })}
          <Button variant="dark" size="sm" onClick={onPresent}>Present</Button>
          <Button size="sm" onClick={onCoach}>Book a coach</Button>
        </nav>
      </div>
    </header>
  );
}
