import { useState } from 'react';
import Card from './Card.jsx';

const TERMS = [
  { term: 'Хеш (hash)', text: 'Кез келген мәтінді тұрақты ұзындықты жолға айналдыратын бір жақты функцияның нәтижесі. Хештен бастапқы мәтінді қалпына келтіру мүмкін емес.' },
  { term: 'SHA-1', text: '160 биттік (40 hex таңба) хеш алгоритмі. Мұнда тек іздеу кілті ретінде қолданылады, өйткені ағып кету базасы осы форматта сақталған. Құпия сөздерді сақтау үшін SHA-1 жарамайды: ол үшін bcrypt, scrypt немесе Argon2 қолданылады.' },
  { term: 'Hex (он алтылық жүйе)', text: '0–9 және A–F таңбалары. Бір таңбаның 16 мәні бар, бір таңба 4 битке тең.' },
  { term: 'Префикс', text: 'Хештің алғашқы 5 таңбасы. Тек осы бөлік серверге жіберіледі.' },
  { term: 'Суффикс', text: 'Хештің қалған 35 таңбасы. Браузерден шықпайды, салыстыру үшін ғана қолданылады.' },
  { term: 'k-anonymity', text: 'Әр жазба кемінде k басқа жазбадан ажыратылмайтындай етіп деректерді жасыру тәсілі. Мұнда k — бір префикске сәйкес келетін хештер саны (нақты API-да ~2000).' },
  { term: 'Ағып кету (data breach)', text: 'Сайттың пайдаланушылар базасы (логиндер, құпия сөздер) шабуылдаушылардың қолына түсуі.' },
  { term: 'Сөздік шабуылы', text: 'Танымал құпия сөздер тізімін біртіндеп тексеру. Әлсіз құпия сөздер осылай тез табылады.' },
  { term: 'Энтропия', text: 'Құпия сөздің болжанбаушылық өлшемі, битпен беріледі. H = L × log₂(N). Әр қосымша бит нұсқалар санын екі есе көбейтеді.' },
  { term: 'Padding', text: 'Жауаптың нақты мазмұнын жасыру үшін қосылатын жалған деректер. Мұнда санауы 0 болатын жалған жолдар.' },
  { term: 'Side-channel (жанама арна)', text: 'Мазмұнның өзі емес, оның сипаттамалары (өлшемі, уақыты) арқылы ақпараттың ағуы.' },
  { term: 'Secure context', text: 'HTTPS немесе localhost арқылы ашылған бет. crypto.subtle тек осындай бетте жұмыс істейді.' },
  { term: 'AbortController', text: 'Басталған fetch сұрауын тоқтатуға мүмкіндік беретін браузер объектісі. Ескі жауаптың жаңа нәтиженің үстіне жазылуын (race condition) болдырмайды.' },
  { term: 'CORS', text: 'Браузердің басқа доменге жасалатын сұрауларды шектеу механизмі. Сервер рұқсат берсе ғана жауапты оқуға болады.' },
  { term: 'XSS', text: 'Cross-Site Scripting: бетке зиянды JavaScript енгізу. React мәтінді автоматты түрде экрандайды, сондықтан {мәтін} қауіпсіз.' },
  { term: 'CSP', text: 'Content-Security-Policy: бетке қай көздерден скрипт, стиль және сұрау жүктеуге болатынын шектейтін тақырып.' },
  { term: 'Modulo bias', text: '«Кездейсоқ сан % N» кезінде кейбір мәндердің жиірек түсуі. Rejection sampling арқылы жойылады.' },
];

export default function Glossary() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = q
    ? TERMS.filter((t) => t.term.toLowerCase().includes(q) || t.text.toLowerCase().includes(q))
    : TERMS;

  return (
    <Card
      id="glossary"
      icon="book"
      title="Терминдер сөздігі"
      subtitle={`${TERMS.length} термин — қорғауға дайындалу үшін`}
      className="span-2"
    >
      <label htmlFor="glossary-search" className="sr-only">Терминді іздеу</label>
      <input
        id="glossary-search"
        className="input"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Іздеу: хеш, padding, CORS…"
        autoComplete="off"
      />
      {filtered.length === 0 ? (
        <p className="muted">«{query}» бойынша ештеңе табылмады.</p>
      ) : (
        <dl className="glossary">
          {filtered.map((t) => (
            <div key={t.term} className="glossary-item">
              <dt>{t.term}</dt>
              <dd>{t.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </Card>
  );
}
