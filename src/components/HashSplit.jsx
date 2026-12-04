import Card from './Card.jsx';

const EXAMPLE = '5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8';

export default function HashSplit({ hash, prefix, suffix }) {
  const shownPrefix = hash ? prefix : EXAMPLE.slice(0, 5);
  const shownSuffix = hash ? suffix : EXAMPLE.slice(5);

  return (
    <Card
      id="server"
      icon="hash"
      step="2"
      title="Хеш екіге бөлінеді"
      subtitle={hash ? 'Сіздің құпия сөзіңіздің SHA-1 хеші' : 'Мысал: «password» сөзінің хеші'}
      explain={{
        what: 'SHA-1 — кез келген мәтінді 40 таңбалы hex жолға айналдыратын бір жақты функция. Хештен құпия сөзді кері қалпына келтіру мүмкін емес, бірақ бірдей сөздің хеші әрқашан бірдей.',
        why: 'Алғашқы 5 таңба (префикс) серверге кетеді, қалған 35 таңба (суффикс) браузерде қалады. Сервер толық хешті көрмегендіктен, сіз қай құпия сөзді тексергеніңізді біле алмайды.',
        code: 'lib/hash.js → splitHash(hash) → { prefix, suffix }',
      }}
    >
      <div className="hash-box mono" aria-label="SHA-1 хеші">
        <span className="hash-prefix">{shownPrefix}</span>
        <span className="hash-suffix">{shownSuffix}</span>
      </div>
      <div className="hash-legend">
        <span className="legend-sent">▮ Серверге кетеді: {shownPrefix.length} таңба</span>
        <span className="legend-kept">▮ Браузерде қалады: {shownSuffix.length} таңба</span>
      </div>
    </Card>
  );
}
