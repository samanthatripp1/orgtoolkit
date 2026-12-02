// Small shared building blocks.

export function Button({ variant = 'primary', size, className = '', ...props }) {
  const cls = ['btn', `btn--${variant}`, size && `btn--${size}`, className].filter(Boolean).join(' ');
  return <button type="button" className={cls} {...props} />;
}

export function LinkButton({ tone, className = '', ...props }) {
  return <button type="button" className={['link-btn', tone && `link-btn--${tone}`, className].filter(Boolean).join(' ')} {...props} />;
}

export function Pill({ tone = 'teal', size, className = '', style, children }) {
  return (
    <span className={['pill', `pill--${tone}`, size && `pill--${size}`, className].filter(Boolean).join(' ')} style={style}>
      {children}
    </span>
  );
}

export function Dot({ color, size }) {
  return <span className="dot" style={{ background: color, ...(size ? { width: size, height: size } : {}) }} />;
}

export function Bar({ value, kind = 'self', small = false }) {
  return (
    <span className={`bar bar--${kind}` + (small ? ' bar--sm' : '')}>
      <span style={{ width: value }} />
    </span>
  );
}

export function Check({ on, onToggle, label, deep = false, disabled = false }) {
  return (
    <button
      type="button"
      className={'check' + (deep ? ' check--deep' : '') + (on ? ' is-on' : '')}
      onClick={onToggle}
      title={label}
      aria-label={label}
      aria-pressed={on}
      disabled={disabled}
    >
      <span className="check__mark">{on ? '✓' : ''}</span>
    </button>
  );
}

export function NumBadge({ n }) {
  return (
    <span className="num-badge" aria-hidden="true">
      {n}
    </span>
  );
}

export function SectionHeading({ n, children }) {
  return (
    <div className="row" style={{ flexWrap: 'nowrap' }}>
      <NumBadge n={n} />
      <h2 className="h-2">{children}</h2>
    </div>
  );
}

export function Chip({ on, onClick, tone, children }) {
  return (
    <button type="button" className={'chip' + (tone ? ` chip--${tone}` : '') + (on ? ' is-on' : '')} onClick={onClick} aria-pressed={on}>
      {children}
    </button>
  );
}

export function Field({ id, label, children }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
      </label>
      {children}
    </div>
  );
}

/** "You" / "Your team" score pair used on results and skill cards. */
export function ScorePair({ selfText, teamText, hasTeam }) {
  return (
    <div className="highlight__scores">
      <span className="score">
        <span className="score__label" style={{ color: 'var(--indigo)' }}>You</span>
        <span className="score__value">{selfText}</span>
      </span>
      {hasTeam && (
        <span className="score">
          <span className="score__label" style={{ color: 'var(--teal-ink)' }}>Your team</span>
          <span className="score__value">{teamText}</span>
        </span>
      )}
    </div>
  );
}
