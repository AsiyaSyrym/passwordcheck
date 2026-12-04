/**
 * Қарсы алу жолағы: тақырып және қалқан бейнесі (SVG, тек безендіру).
 */
export default function Hero() {
  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div>
        <h1 id="welcome-title"><span>Қош келдіңіз,</span> пайдаланушы!</h1>
        <p>Құпиясөздің қауіпсіздігін тексеріңіз және өз деректеріңізді қорғаңыз. Құпиясөз браузерден шықпайды: серверге хештің тек 5 таңбасы кетеді.</p>
      </div>
      <svg className="welcome-art" viewBox="0 0 240 160" aria-hidden="true">
        <defs>
          <radialGradient id="wg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#4f8cff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#4f8cff" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="wg-shield" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fb0ff" />
            <stop offset="1" stopColor="#3b6cf6" />
          </linearGradient>
        </defs>
        <circle cx="120" cy="80" r="78" fill="url(#wg-glow)" />
        <g stroke="#3b5bdb" strokeOpacity="0.35" fill="none">
          <ellipse cx="120" cy="80" rx="100" ry="34" />
          <ellipse cx="120" cy="80" rx="70" ry="70" />
          <path d="M20 80h200M120 10v140" />
        </g>
        <g fill="#9cc0ff">
          <circle cx="40" cy="62" r="1.6" /><circle cx="196" cy="52" r="1.6" /><circle cx="62" cy="118" r="1.6" />
          <circle cx="182" cy="112" r="1.6" /><circle cx="150" cy="22" r="1.6" /><circle cx="88" cy="30" r="1.6" />
        </g>
        <path d="M120 28l38 14v26c0 24-16.5 44-38 54-21.5-10-38-30-38-54V42l38-14z" fill="#0b1640" stroke="url(#wg-shield)" strokeWidth="4" />
        <rect x="104" y="72" width="32" height="26" rx="5" fill="url(#wg-shield)" />
        <path d="M110 72v-8a10 10 0 0 1 20 0v8" fill="none" stroke="url(#wg-shield)" strokeWidth="4" />
        <circle cx="120" cy="84" r="3.5" fill="#0b1640" />
      </svg>
    </section>
  );
}
