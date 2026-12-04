import Card from './Card.jsx';
import Icon from './Icon.jsx';
import { humanNumber } from '../lib/prefixMath.js';

function formatCount(n) {
  return n.toLocaleString('ru-RU');
}

export default function ResultCard({ status, error, match, realNeighbors, offline, onRetry, onUseDemo }) {
  let body;

  if (status === 'idle') {
    body = (
      <div className="empty">
        <div className="empty-icon" aria-hidden="true">◐</div>
        <p><b>Әзірге тексеру жоқ</b></p>
        <p className="muted">Құпия сөзді енгізіп, «Тексеру» батырмасын басыңыз. Нәтиже осы жерде шығады.</p>
      </div>
    );
  } else if (status === 'loading') {
    body = (
      <div className="loading" role="status">
        <span className="spinner" aria-hidden="true" />
        <p>Префикс бойынша тізім жүктелуде…</p>
      </div>
    );
  } else if (status === 'error') {
    body = (
      <div className="error-box" role="alert">
        <p><b>Қате:</b> {error}</p>
        <div className="row-gap">
          <button type="button" className="btn" onClick={onRetry}>Қайта көру</button>
          {!offline && (
            <button type="button" className="btn btn-ghost" onClick={onUseDemo}>Демо режимді қосу</button>
          )}
        </div>
      </div>
    );
  } else if (realNeighbors === 0 && !match) {
    body = (
      <div className="empty">
        <p><b>Бұл префикспен базада бірде-бір жол жоқ</b></p>
        <p className="muted">Демо базада барлық префикс бола бермейді. Нақты API-да бұндай жағдай өте сирек.</p>
      </div>
    );
  } else {
    const leaked = Boolean(match);
    body = (
      <>
        <div className={`verdict ${leaked ? 'verdict-leak' : 'verdict-ok'}`}>
          <span className="verdict-icon"><Icon name={leaked ? 'alert' : 'shield'} size={40} /></span>
          <div>
            <h3>{leaked ? 'Құпиясөзіңіз тараған!' : 'Құпиясөзіңіз қауіпсіз!'}</h3>
            <p>{leaked ? 'Бұл құпиясөз деректердің ағып кетуінде табылды.' : 'Бұл құпиясөз белгілі ағып кетулерде табылмады.'}</p>
          </div>
        </div>
        <div className="stats">
          <div className={`stat ${leaked ? 'stat-danger' : 'stat-safe'}`}>
            <span>{leaked ? 'Ағып кеткен' : 'Ағып кетулерде'}</span>
            <b title={leaked ? formatCount(match.count) : undefined}>{leaked ? `${humanNumber(match.count)} рет` : 'табылмады'}</b>
            {leaked && <small className="exact">дәл: {formatCount(match.count)}</small>}
          </div>
          <div className="stat">
            <span>Сіз жасырынған топ</span>
            <b>{formatCount(realNeighbors)}</b>
          </div>
          <div className="stat">
            <span>Серверге болжау мүмкіндігі</span>
            <b>1 / {formatCount(Math.max(realNeighbors, 1))}</b>
          </div>
        </div>
        {leaked ? (
          <p className="alert alert-danger">
            ⚠ Бұл құпия сөз белгілі ағып кетулерде кездеседі. Оны ешбір аккаунтта қолданбаңыз, ал қолданып жүрсеңіз, ауыстырыңыз.
          </p>
        ) : (
          <p className="alert alert-safe">
            ✓ Бұл құпия сөз белгілі ағып кетулерде жоқ. Бірақ бұл оның мықты екенін білдірмейді: күш бағасын қараңыз.
          </p>
        )}
        {offline && <p className="msg msg-muted">Демо режим: кездесу сандары шартты.</p>}
      </>
    );
  }

  return (
    <Card
      id="result"
      icon="target"
      title="Нәтиже"
      explain={{
        what: 'Сервер қайтарған тізімнің ішінен біздің 35 таңбалы суффиксімізді браузер өзі іздейді. Табылса, оның жанындағы сан — бұл құпия сөз ағып кетулерде неше рет кездескенін көрсетеді.',
        why: '«Сіз жасырынған топ» — бір префикске сәйкес келетін нақты хештер саны. Сервер үшін сіз солардың кез келгені болуыңыз мүмкін. Бұл k-anonymity-дегі k саны.',
        code: 'lib/hash.js → findSuffix(entries, suffix); hooks/usePwnedCheck.js → status: idle | loading | success | error',
      }}
    >
      <div aria-live="polite">{body}</div>
    </Card>
  );
}
