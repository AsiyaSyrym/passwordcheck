import Icon from './Icon.jsx';

/** «Неліктен тек 5 символ?» — қысқа түсіндірме, толығы слайдер бөлімінде */
export default function WhyFive() {
  return (
    <aside className="why" aria-labelledby="why-title">
      <span className="why-icon"><Icon name="shield" /></span>
      <div>
        <h3 id="why-title">Неліктен тек 5 символ?</h3>
        <p>
          5 символ 16⁵ = 1 048 576 топ береді, әр топта ~2000 хеш бар. Сервер сіздің хешіңізді осы 2000-ның арасынан ажырата алмайды. Бұл — k-anonymity.
        </p>
        <a href="#slider">Толығырақ: префикс слайдері</a>
      </div>
    </aside>
  );
}
