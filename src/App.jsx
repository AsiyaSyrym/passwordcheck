import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import Hero from './components/Hero.jsx';
import Converter from './components/Converter.jsx';
import PasswordForm from './components/PasswordForm.jsx';
import ProcessTiles from './components/ProcessTiles.jsx';
import PrivacyMonitor from './components/PrivacyMonitor.jsx';
import WhyFive from './components/WhyFive.jsx';
import History from './components/History.jsx';
import SessionStats from './components/SessionStats.jsx';
import HashSplit from './components/HashSplit.jsx';
import RequestInspector from './components/RequestInspector.jsx';
import ResultCard from './components/ResultCard.jsx';
import StrengthMeter from './components/StrengthMeter.jsx';
import NeighborsList from './components/NeighborsList.jsx';
import PrefixSlider from './components/PrefixSlider.jsx';
import DictionaryAttack from './components/DictionaryAttack.jsx';
import PaddingExperiment from './components/PaddingExperiment.jsx';
import Generator from './components/Generator.jsx';
import ThreatModel from './components/ThreatModel.jsx';
import Glossary from './components/Glossary.jsx';
import DefenseMode from './components/DefenseMode.jsx';
import { usePwnedCheck } from './hooks/usePwnedCheck.js';
import { useDictionary } from './hooks/useDictionary.js';
import { sha1Hex, splitHash, findSuffix } from './lib/hash.js';
import { analyzeStrength, finalScore } from './lib/strength.js';

export default function App() {
  // Құпия сөздің өзі мұнда сақталмайды: тек хеш, талдау нәтижесі және ұзындығы.
  const [hash, setHash] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const [hashing, setHashing] = useState(false);
  const [hashError, setHashError] = useState(null);
  const [padding, setPadding] = useState(true);
  const [offline, setOffline] = useState(false);
  const [defenseOpen, setDefenseOpen] = useState(false);
  const [history, setHistory] = useState([]); // тек жадта, localStorage-қа жазылмайды

  const pendingRef = useRef(null); // соңғы тексерудің мета-деректері (ұзындығы, уақыты)
  const loggedRef = useRef(0); // тарихқа қай сұрау жазылғаны (екі рет жазбау үшін)

  const { prefix, suffix } = hash ? splitHash(hash) : { prefix: '', suffix: '' };
  const check = usePwnedCheck(prefix, { padding, offline, requestId });
  const dictionary = useDictionary();

  // Туынды мәндер (derived state) — бөлек state-те қайталанбайды
  const entries = check.data?.entries ?? [];
  const match = check.status === 'success' ? findSuffix(entries, suffix) : null;
  const realNeighbors = entries.filter((e) => !e.padding).length;
  const leakedCount = match?.count ?? 0;
  const inDictionary = Boolean(hash) && dictionary.items.some((item) => item.hash === hash);
  const result = finalScore(analysis, { leaked: leakedCount > 0, inDictionary });
  const score = result?.score ?? null;

  // Сұрау сәтті аяқталғанда нәтижені тарихқа қосамыз
  useEffect(() => {
    if (check.status !== 'success' || !pendingRef.current || loggedRef.current === requestId) return;
    loggedRef.current = requestId;
    const meta = pendingRef.current;
    setHistory((prev) => [
      { id: requestId, time: meta.time, length: meta.length, prefix, count: leakedCount, score },
      ...prev,
    ].slice(0, 10));
  }, [check.status, requestId, prefix, leakedCount, score]);

  async function handleCheck(password) {
    setHashError(null);
    setHashing(true);
    try {
      const newHash = await sha1Hex(password);
      pendingRef.current = { length: [...password].length, time: new Date() };
      setAnalysis(analyzeStrength(password));
      setHash(newHash);
      setRequestId((id) => id + 1);
    } catch (err) {
      setHashError(err.message);
    } finally {
      setHashing(false);
    }
  }

  const closeDefense = useCallback(() => setDefenseOpen(false), []);
  const busy = hashing || check.status === 'loading';

  return (
    <>
      <Header
        padding={padding}
        onPaddingChange={setPadding}
        offline={offline}
        onOfflineChange={setOffline}
        onDefense={() => setDefenseOpen(true)}
      />

      <div className="layout">
        <Sidebar />

        <main id="top" className="main">
          <Hero />

          <Converter />

          <div className="dash">
            <div className="dash-main">
              <div className="check-panel">
                <PasswordForm onCheck={handleCheck} busy={busy} hashError={hashError} lastChecked={Boolean(hash)} />
                <StrengthMeter analysis={analysis} result={result} leaked={leakedCount > 0} inDictionary={inDictionary} />
              </div>
              <ProcessTiles hash={hash} prefix={prefix} status={check.status} realNeighbors={realNeighbors} />
              <ResultCard
                status={check.status}
                error={check.error}
                match={match}
                realNeighbors={realNeighbors}
                offline={offline}
                onRetry={() => setRequestId((id) => id + 1)}
                onUseDemo={() => setOffline(true)}
              />
              <History items={history} />
              <SessionStats items={history} />
            </div>

            <div className="dash-side">
              <PrivacyMonitor hash={hash} prefix={prefix} status={check.status} realNeighbors={realNeighbors} match={match} />
              <WhyFive />
              <Generator onCheck={handleCheck} busy={busy} />
            </div>
          </div>

          <h2 id="deep" className="section-title">Толық талдау: серверге не кетті және неге бұл қауіпсіз</h2>
          <div className="grid">
            <HashSplit hash={hash} prefix={prefix} suffix={suffix} />
            <RequestInspector prefix={prefix} padding={padding} offline={offline} status={check.status} data={check.data} />
            <NeighborsList key={`${prefix}-${requestId}`} status={check.status} entries={entries} suffix={suffix} prefix={prefix} />
            <DictionaryAttack dictionary={dictionary} prefix={prefix} hash={hash} />
            <PrefixSlider realNeighbors={realNeighbors} offline={offline} />
            <PaddingExperiment offline={offline} userPrefix={prefix} />
            <ThreatModel />
            <Glossary />
          </div>

          <footer className="footer">
            <p>PASSGUARD X — SDT1072 «Киберқорғау» пәнінің оқу жобасы. React және Vite, GitHub Pages-те жарияланған.</p>
            <p className="muted">Құпиясөздер ешқайда сақталмайды және жіберілмейді.</p>
          </footer>
        </main>
      </div>

      <DefenseMode
        open={defenseOpen}
        onClose={closeDefense}
        hash={hash}
        prefix={prefix}
        suffix={suffix}
        status={check.status}
        realNeighbors={realNeighbors}
        leakedCount={leakedCount}
      />
    </>
  );
}
