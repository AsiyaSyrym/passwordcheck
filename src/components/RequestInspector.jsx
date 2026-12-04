import Card from './Card.jsx';
import { humanBytes } from '../lib/prefixMath.js';
import { API_RANGE_URL } from '../config.js';

export default function RequestInspector({ prefix, padding, offline, status, data }) {
  const url = data?.url ?? (prefix ? `${API_RANGE_URL}${prefix}` : `${API_RANGE_URL}?????`);
  const realLines = data ? data.entries.filter((e) => !e.padding).length : null;
  const padLines = data ? data.entries.length - realLines : null;
  // Нақты жіберілген header-лерді көрсетеміз (резерв жағдайында padding болмауы мүмкін)
  const sentPadding = data ? Boolean(data.headers['Add-Padding']) : padding;

  return (
    <Card
      id="request"
      icon="send"
      step="3"
      title="Серверге не кетті — дәлел"
      subtitle="Нақты жіберілген сұрау. Басқа ештеңе жіберілмейді"
      explain={{
        what: 'Браузер жіберген HTTP сұраудың толық көшірмесі: мекенжай, тақырыптар (headers) және жауаптың өлшемі. Құпия сөз де, толық хеш те бұл сұрауда жоқ.',
        why: 'Мұғалімге «құпия сөз шықпайды» деп айтудың орнына, мұнда соны дәлелдейміз. Мұны браузердің DevTools → Network қойындысымен салыстырып тексеруге болады.',
        code: 'lib/api.js → fetchRange(prefix, { padding, offline, signal })',
      }}
    >
      <pre className="request mono" aria-label="HTTP сұрау">
        <span className="k">GET</span> {url}
        {'\n'}
        {sentPadding ? (
          <>
            <span className="k">Add-Padding:</span> true
          </>
        ) : (
          <span className="muted"># Add-Padding өшірулі</span>
        )}
        {'\n'}
        <span className="k">Referrer-Policy:</span> no-referrer
      </pre>

      <ul className="sent-list">
        <li className="ok">✓ Жіберілді: префикс «{prefix || '?????'}» (5 таңба)</li>
        <li className="no">✗ Жіберілмеді: құпия сөз</li>
        <li className="no">✗ Жіберілмеді: толық хеш (40 таңба)</li>
        <li className="no">✗ Жіберілмеді: суффикс (35 таңба)</li>
      </ul>

      <div className="flow" aria-label="Деректер ағыны">
        <div className="flow-node">
          <b>Браузер</b>
          <span>SHA-1 есептеу</span>
        </div>
        <div className="flow-arrow"><span>тек «{prefix || '?????'}»</span></div>
        <div className="flow-node">
          <b>{offline ? 'Демо база' : 'API сервері'}</b>
          <span>суффикстер тізімі</span>
        </div>
        <div className="flow-arrow"><span>тізім</span></div>
        <div className="flow-node">
          <b>Браузер</b>
          <span>жергілікті салыстыру</span>
        </div>
      </div>

      {status === 'success' && data && (
        <div className="mini-stats">
          <div><span>Жауап өлшемі</span><b>{humanBytes(data.bytes)}</b></div>
          <div><span>Уақыт</span><b>{data.ms} мс</b></div>
          <div><span>Нақты жолдар</span><b>{realLines}</b></div>
          <div><span>Толтырма жолдар</span><b>{padLines}</b></div>
        </div>
      )}
      {status === 'success' && data?.paddingFallback && (
        <p className="msg msg-warn">
          ⚠ Сервер Add-Padding header-ін қабылдамады (CORS), сондықтан сұрау онсыз қайталанды. Префикс бәрібір 5 таңба ғана.
        </p>
      )}
      {status === 'loading' && <p className="msg msg-muted">Сұрау жіберілуде…</p>}
    </Card>
  );
}
