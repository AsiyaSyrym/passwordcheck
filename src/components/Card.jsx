import Explain from './Explain.jsx';
import Icon from './Icon.jsx';

/**
 * Барлық бөлімдерге ортақ карточка.
 * icon — тақырып жанындағы иконка атауы; explain — { what, why, code }, берілсе астында «Расшифровка» шығады.
 */
export default function Card({ id, step, icon, title, subtitle, explain, className = '', children }) {
  return (
    <section id={id} className={`card ${className}`} aria-labelledby={id ? `${id}-title` : undefined}>
      <header className="card-head">
        {icon && <span className="card-icon"><Icon name={icon} size={22} /></span>}
        <div>
          <h2 id={id ? `${id}-title` : undefined}>
            {step && <span className="step">{step}</span>}
            {title}
          </h2>
          {subtitle && <p className="card-sub">{subtitle}</p>}
        </div>
      </header>
      <div className="card-body">{children}</div>
      {explain && <Explain {...explain} />}
    </section>
  );
}
