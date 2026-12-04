function Toggle({ id, checked, onChange, label, hint }) {
  return (
    <label className="toggle" htmlFor={id} title={hint}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-track" aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
      <span>{label}</span>
    </label>
  );
}

function Logo() {
  return (
    <svg className="logo-shield" width="40" height="44" viewBox="0 0 40 44" aria-hidden="true">
      <defs>
        <linearGradient id="lg-shield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f8cff" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <path d="M20 2l16 6v11c0 10-7 18.5-16 23C11 37.5 4 29 4 19V8l16-6z" fill="none" stroke="url(#lg-shield)" strokeWidth="3" />
      <path d="M13 22l5 5 9-10" fill="none" stroke="url(#lg-shield)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Header({ padding, onPaddingChange, offline, onOfflineChange, onDefense }) {
  return (
    <header className="topbar">
      <a className="logo" href="#top" aria-label="PASSGUARD X — басты бет">
        <Logo />
        <span>
          <b>PASSGUARD <em>X</em></b>
          <small>Қауіпсіздігіңіз — біздің басымдығымыз</small>
        </span>
      </a>

      <div className="topbar-actions">
        <Toggle
          id="padding-toggle"
          checked={padding}
          onChange={onPaddingChange}
          label="Padding"
          hint="Add-Padding: true — жауап ұзындығын жасырады"
        />
        <Toggle
          id="offline-toggle"
          checked={offline}
          onChange={onOfflineChange}
          label="Демо режим"
          hint="API қолжетімсіз болса, public/demo-hashes.txt файлы қолданылады"
        />
        <button type="button" className="btn btn-outline" onClick={onDefense}>
          ▶ Қорғау режимі
        </button>
      </div>
    </header>
  );
}
