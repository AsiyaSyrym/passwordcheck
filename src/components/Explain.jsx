import { useState } from 'react';

/**
 * «Расшифровка» — әр бөлімнің астындағы ашылмалы түсіндірме.
 * what — бұл не көрсетеді, why — неге маңызды, code — кодта қай жерде.
 * Мәтін тек {} арқылы шығады (innerHTML жоқ).
 */
export default function Explain({ what, why, code, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`explain ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="explain-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="explain-icon" aria-hidden="true">{open ? '−' : '?'}</span>
        {open ? 'Расшифровканы жасыру' : 'Расшифровка: бұл не?'}
      </button>

      {open && (
        <div className="explain-body">
          {what && (
            <div className="explain-block">
              <h4>Бұл не?</h4>
              <p>{what}</p>
            </div>
          )}
          {why && (
            <div className="explain-block">
              <h4>Неге маңызды?</h4>
              <p>{why}</p>
            </div>
          )}
          {code && (
            <div className="explain-block">
              <h4>Кодта қай жерде?</h4>
              <p className="mono">{code}</p>
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  );
}
