import { useEffect, useState } from 'react';

function buildSteps({ hash, prefix, suffix, status, realNeighbors, leakedCount }) {
  const has = Boolean(hash);
  return [
    {
      title: 'Пайдаланушы құпия сөзді енгізеді',
      text: 'Құпия сөз React state-те ғана тұрады. Ол желіге, localStorage-қа немесе консольге жіберілмейді.',
      value: has ? '•••••••• (тексерістен кейін өшірілді)' : 'мысалы: password',
    },
    {
      title: 'Браузер SHA-1 хешін есептейді',
      text: 'crypto.subtle.digest("SHA-1", ...) — браузерге кірістірілген криптография. Ол тек https немесе localhost-та жұмыс істейді.',
      value: has ? hash : '5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8',
    },
    {
      title: 'Хеш екіге бөлінеді',
      text: 'Алғашқы 5 таңба — префикс, қалған 35 таңба — суффикс. Суффикс браузерден шықпайды.',
      value: has ? `${prefix} | ${suffix}` : '5BAA6 | 1E4C9B93F3F0682250B6CF8331B7EE68FD8',
    },
    {
      title: 'Серверге тек префикс кетеді',
      text: 'GET /range/{префикс} және Add-Padding: true. Сервер ~1 млн мүмкін префикстің біреуін ғана көреді.',
      value: `GET /range/${has ? prefix : '5BAA6'}`,
    },
    {
      title: 'Сервер барлық көршілерді қайтарады',
      text: 'Осы префикспен басталатын барлық хештердің суффикстері мен олардың кездесу саны қайтады.',
      value: status === 'success' ? `${realNeighbors} нақты көрші` : '~2000 көрші',
    },
    {
      title: 'Салыстыру браузерде жүреді',
      text: 'Біз суффиксімізді тізімнен өзіміз іздейміз. Сервер бұл салыстыру туралы ештеңе білмейді: k-anonymity дегеніміз осы.',
      value: status === 'success'
        ? (leakedCount ? `Табылды: ${leakedCount.toLocaleString('ru-RU')} рет` : 'Табылмады')
        : 'нәтиже: табылды / табылмады',
    },
  ];
}

export default function DefenseMode({ open, onClose, ...data }) {
  const [step, setStep] = useState(0);
  const [autoplay, setAutoplay] = useState(false);
  const steps = buildSteps(data);
  const last = steps.length - 1;

  // Автоматты ойнату: әр 4 секунд сайын келесі қадам. Тазалау — clearInterval.
  useEffect(() => {
    if (!open || !autoplay) return undefined;
    const timer = setInterval(() => {
      setStep((s) => (s >= last ? 0 : s + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, [open, autoplay, last]);

  // Пернетақта: Esc — жабу, ← → — қадамдар
  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setStep((s) => Math.min(last, s + 1));
      if (e.key === 'ArrowLeft') setStep((s) => Math.max(0, s - 1));
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, last]);

  useEffect(() => {
    if (open) setStep(0);
    else setAutoplay(false);
  }, [open]);

  if (!open) return null;
  const current = steps[step];

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="defense-title">
      <div className="defense">
        <div className="defense-head">
          <h2 id="defense-title">Қорғау режимі: алгоритм қадам-қадаммен</h2>
          <button type="button" className="btn btn-icon" onClick={onClose} aria-label="Жабу">✕</button>
        </div>

        <ol className="defense-steps">
          {steps.map((s, i) => (
            <li key={s.title} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
              <button type="button" onClick={() => setStep(i)}>
                <span className="num">{i + 1}</span>
                <span className="label">{s.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="defense-body" aria-live="polite">
          <p className="defense-count">Қадам {step + 1} / {steps.length}</p>
          <h3>{current.title}</h3>
          <p>{current.text}</p>
          <div className="defense-value mono">{current.value}</div>
        </div>

        <div className="defense-nav">
          <button type="button" className="btn" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>← Артқа</button>
          <button type="button" className="btn btn-ghost" onClick={() => setAutoplay((a) => !a)}>
            {autoplay ? '❚❚ Тоқтату' : '▶ Автоматты'}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setStep((s) => Math.min(last, s + 1))} disabled={step === last}>Алға →</button>
        </div>
        <p className="muted small center">Пернетақта: ← → қадамдар, Esc — жабу</p>
      </div>
    </div>
  );
}
