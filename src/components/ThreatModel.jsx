import Card from './Card.jsx';

const THREATS = [
  {
    id: 'server',
    threat: 'Сервер иесі қандай құпия сөз тексерілгенін біліп алады',
    defense: 'Тек 5 таңбалы префикс жіберіледі. Сервер ~2000 хештің қайсысы сіздікі екенін білмейді (k-anonymity).',
    status: 'ok',
  },
  {
    id: 'mitm',
    threat: 'Желіні тыңдау (man-in-the-middle)',
    defense: 'Барлық сұрау HTTPS арқылы жүреді. Тыңдаған адам префиксті де көрмейді.',
    status: 'ok',
  },
  {
    id: 'side',
    threat: 'Жауап өлшемі бойынша префиксті болжау (side-channel)',
    defense: 'Add-Padding: true — жауапқа кездейсоқ санды жалған жолдар қосылады, сондықтан өлшем әр жолы өзгереді.',
    status: 'ok',
  },
  {
    id: 'dict',
    threat: 'Әлсіз құпия сөзді префикс арқылы сөздіктен табу',
    defense: 'k-anonymity бұл жағдайда қорғамайды. Сондықтан сайт күш бағасын көрсетеді және ағып кеткен сөзді қолданбауды ескертеді.',
    status: 'partial',
  },
  {
    id: 'xss',
    threat: 'XSS: бетке зиянды код енгізу',
    defense: 'Барлық мәтін React-та {мәтін} арқылы шығады (автоматты экрандалады). innerHTML мен dangerouslySetInnerHTML жоқ. Production жинағында Content-Security-Policy қосылған.',
    status: 'ok',
  },
  {
    id: 'storage',
    threat: 'Құпия сөз құрылғыда қалып қояды',
    defense: 'localStorage, sessionStorage, cookie және console.log қолданылмайды. Тексерістен кейін өріс тазартылады.',
    status: 'ok',
  },
  {
    id: 'rng',
    threat: 'Генератордың кездейсоқтығын болжау',
    defense: 'crypto.getRandomValues() және rejection sampling. Math.random() қолданылмайды.',
    status: 'ok',
  },
  {
    id: 'referrer',
    threat: 'Referer тақырыбы арқылы сайт мекенжайының ағуы',
    defense: 'referrer: no-referrer саясаты қойылған.',
    status: 'ok',
  },
  {
    id: 'secrets',
    threat: 'Кодтағы кілттер мен токендердің ағуы',
    defense: 'API кілтті қажет етпейді. Репозиторийде ешқандай құпия (кілт, токен, құпия сөз) жоқ.',
    status: 'ok',
  },
];

const STATUS = {
  ok: { label: 'Қорғалған', className: 'badge-ok' },
  partial: { label: 'Қалдық қауіп', className: 'badge-warn' },
};

export default function ThreatModel() {
  return (
    <Card
      id="threats"
      icon="file"
      title="Қауіп моделі"
      subtitle="Кім, не арқылы шабуыл жасай алады және біз қалай қорғаймыз"
      className="span-2"
      explain={{
        what: 'Қауіп моделі — жүйеге қандай шабуылдар болуы мүмкін екенін және әрқайсысына қарсы қандай қорғаныс бар екенін жүйелі түрде сипаттау.',
        why: 'Жобада ешбір қорғаныс 100% емес. «Қалдық қауіп» — әдістің өзі жаба алмайтын жағдай. Оны жасырмай көрсету — шынайы киберқауіпсіздік тәсілі.',
        code: 'ThreatModel.jsx → THREATS.map(t => <tr key={t.id}>)',
      }}
    >
      <div className="table-wrap">
        <table className="threats">
          <thead>
            <tr><th>Қауіп</th><th>Қорғаныс</th><th>Күйі</th></tr>
          </thead>
          <tbody>
            {THREATS.map((t) => (
              <tr key={t.id}>
                <td>{t.threat}</td>
                <td>{t.defense}</td>
                <td><span className={`badge ${STATUS[t.status].className}`}>{STATUS[t.status].label}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
