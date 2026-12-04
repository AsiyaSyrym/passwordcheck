import Card from './Card.jsx';

const COLORS = { 'әлсіз': '#ff5a6e', 'орташа': '#ffb547', 'жақсы': '#4f8cff', 'мықты': '#2ee6a6' };

export default function StrengthMeter({ analysis, result, leaked, inDictionary }) {
  return (
    <Card
      id="strength"
      icon="activity"
      title="Күш бағасы (энтропия)"
      subtitle="Ағып кетпеген құпия сөз де әлсіз болуы мүмкін"
      explain={{
        what: 'Энтропия — шабуылдаушы құпия сөзді табу үшін қанша нұсқаны тексеруі керектігінің өлшемі (битпен). H = L × log₂(N): L — ұзындық, N — қолданылған символдар жиыны (кіші әріп 26, бас әріп 26, сан 10, арнайы символ 33).',
        why: '100 бит = 100 балл. Әр қауіпті үлгі (aaa, 123, жыл) −10 балл. Егер құпия сөз ағып кеткен не сөздікте болса, балл 10-нан аспайды: шабуылдаушы мұндай сөздерді бірінші тексереді, сондықтан ұзындығы көмектеспейді.',
        code: 'lib/strength.js → analyzeStrength(), entropyBits(), finalScore()',
      }}
    >
      {!analysis ? (
        <p className="muted">Құпия сөзді тексергеннен кейін бағасы шығады. Құпия сөздің өзі сақталмайды, тек талдау нәтижесі сақталады.</p>
      ) : (
        <>
          <div className="ring-wrap">
            <div
              className="ring"
              style={{ '--value': result.score, '--color': COLORS[result.label] }}
              role="img"
              aria-label={`Күш бағасы: 100-ден ${result.score}, ${result.label}`}
            >
              <div className="ring-inner">
                <b>{result.score}<small>/100</small></b>
                <span style={{ color: COLORS[result.label] }}>{result.label}</span>
              </div>
            </div>
            <ul className="checks">
              {analysis.checks.map((c) => (
                <li key={c.id} className={c.ok ? 'ok' : 'no'}>{c.ok ? '✓' : '✗'} {c.text}</li>
              ))}
              {analysis.patterns.map((p) => (
                <li key={p} className="no">✗ {p}</li>
              ))}
            </ul>
          </div>

          <p className="formula mono">
            H = L × log₂(N) = {analysis.length} × log₂({analysis.pool}) ≈ {analysis.bits.toFixed(1).replace('.', ',')} бит
          </p>

          {result.capped && (
            <p className="alert alert-danger">
              Балл 10-ға дейін шектелді: {leaked ? 'құпия сөз ағып кетулерде бар' : ''}
              {leaked && inDictionary ? ' және ' : ''}
              {inDictionary ? 'шабуылдаушы сөздігінде бар' : ''}.
            </p>
          )}
        </>
      )}
    </Card>
  );
}
