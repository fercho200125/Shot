import { business } from '../config';
import { asset } from '../lib/asset';
import { InstagramIcon } from './Icons';
import { SECTIONS } from './Navbar';
import './Footer.css';

/** "6:00 p. m." sin que "p." y "m." queden en líneas distintas. */
const keepTogether = (text: string) => text.replace(/ ([ap])\. m\./g, ' $1. m.');

export function Footer() {
  return (
    <footer className="footer">
      <div className="checker" aria-hidden="true" />
      <div className="footer__inner wrap">
        <div className="footer__brand">
          <img
            src={asset('img/brand/logo-256.webp')}
            srcSet={`${asset('img/brand/logo-256.webp')} 256w, ${asset('img/brand/logo-512.webp')} 512w`}
            sizes="(max-width: 759px) 168px, 88px"
            width="88"
            height="88"
            alt="Mordida Burger"
            loading="lazy"
          />
          {/* En el celular, las redes van como botón bajo el logo (en computadora, en la columna "Síguenos"). */}
          {business.social.length > 0 && (
            <div className="footer__follow">
              {business.social.map((s) => (
                <a key={s.url} className="footer__pill" href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label === 'Instagram' && <InstagramIcon size={20} />}
                  {s.handle ?? s.label}
                  {s.handle && <span className="sr-only"> en {s.label}</span>}
                </a>
              ))}
            </div>
          )}
        </div>
        <nav aria-label="Pie de página">
          <p className="footer__heading">Explora</p>
          <ul>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="footer__heading">Visítanos</p>
          {business.address && <p className="footer__muted">{business.address}</p>}
          {business.hours && <p className="footer__muted">{keepTogether(business.hours)}</p>}
        </div>
        <div className="footer__social">
          <p className="footer__heading">Síguenos</p>
          {business.social.length ? (
            <ul>
              {business.social.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="footer__muted">Redes sociales por confirmar.</p>
          )}
        </div>
      </div>
      <div className="footer__legal wrap">
        <p>© {new Date().getFullYear()} Mordida Burger. Precios en dólares (USD).</p>
        <a className="footer__credit" href={business.credit.url} target="_blank" rel="noopener noreferrer">
          {business.credit.label}{' '}
          <img src={asset(business.credit.logo)} width="22" height="22" alt="" loading="lazy" />{' '}
          <b>{business.credit.name}</b>
          <span className="sr-only"> (Instagram)</span>
        </a>
      </div>
    </footer>
  );
}
