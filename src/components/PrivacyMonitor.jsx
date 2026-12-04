import Card from './Card.jsx';
import Icon from './Icon.jsx';

function buildSteps({ hash, prefix, status, realNeighbors, match }) {
  const sent = Boolean(prefix) && status !== 'idle';
  return [
    { icon: 'lock', title: 'Құпиясөз енгізілді', text: 'Браузерде қалады', state: hash ? 'done' : 'wait' },
    { icon: 'hash', title: 'SHA-1 хеші есептелді', text: hash ? `${hash.slice(0, 12)}…` : 'Браузерде орындалады', state: hash ? 'done' : 'wait' },
    { icon: 'send', title: '5 символ жіберілді', text: sent ? `Серверге тек «${prefix}»` : 'Серверге тек алғашқы 5 символ', state: sent ? 'done' : 'wait' },
    {
      icon: 'database',
      title: 'Жауап алынды',
      text: status === 'success' ? `${realNeighbors} хеш тізімі` : status === 'error' ? 'Қате: жауап жоқ' : status === 'loading' ? 'Күтілуде…' : 'Хештер тізімі',
      state: status === 'success' ? 'done' : status === 'error' ? 'fail' : status === 'loading' ? 'active' : 'wait',
    },
    {
      icon: 'check',
      title: 'Салыстыру орындалды',
      text: status === 'success' ? (match ? 'Табылды — ағып кеткен' : 'Табылмады') : 'Браузерде толық хеш салыстырылады',
      state: status === 'success' ? (match ? 'fail' : 'done') : 'wait',
    },
  ];
}

const STATE_LABEL = { done: 'орындалды', active: 'орындалуда', fail: 'назар аударыңыз', wait: 'күтуде' };

export default function PrivacyMonitor(props) {
  const steps = buildSteps(props);

  return (
    <Card
      id="privacy"
      icon="eye"
      title="Privacy Monitor"
      subtitle="Серверге қандай деректер жіберілетінін көруіңізге болады"
      explain={{
        what: 'Тексерудің 5 қадамы нақты уақытта көрсетіледі. Әр қадамның күйі (күтуде, орындалды, қате) App-тағы state-тен есептеледі.',
        why: 'Қай қадамда не болатыны және құпия сөздің қай кезде де браузерден шықпайтыны көрнекі түрде дәлелденеді.',
        code: 'PrivacyMonitor.jsx → buildSteps({ hash, prefix, status, realNeighbors, match })',
      }}
    >
      <ol className="monitor">
        {steps.map((s, i) => (
          <li key={s.title} className={`monitor-step is-${s.state}`}>
            <span className="monitor-icon"><Icon name={s.icon} /></span>
            <span className="monitor-num">{i + 1}</span>
            <span className="monitor-text">
              <b>{s.title}</b>
              <small>{s.text}</small>
            </span>
            <span className="sr-only">{STATE_LABEL[s.state]}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
