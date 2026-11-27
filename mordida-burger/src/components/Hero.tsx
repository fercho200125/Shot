import { useOpenStatus } from '../hooks/useOpenStatus';
import { asset } from '../lib/asset';
import { CookingGriddle } from './CookingGriddle';
import { ArrowDownIcon } from './Icons';
import './Hero.css';

export function Hero() {
  const status = useOpenStatus();
  return (
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className="hero__photo">
        <img
          src={asset('img/products/portada.webp')}
          srcSet={`${asset('img/products/portada-640.webp')} 640w, ${asset('img/products/portada.webp')} 1024w`}
          sizes="(min-width: 1024px) min(100vw, 1500px), 100vw"
          width="1024"
          height="683"
          alt="Tres hamburguesas de Mordida Burger en fila sobre una tabla de madera, con la Hawaiana al centro"
          fetchPriority="high"
        />
      </div>

      <div className="hero__content wrap">
        <img className="hero__logo" src={asset('img/brand/logo-512.webp')} width="512" height="512" alt="Mordida Burger" />
        <p className={`hero__status${status.open ? ' is-open' : ''}`} role="status">
          <span className="hero__status-dot" aria-hidden="true" />
          <strong className="hero__status-label">{status.label}</strong>
          <strong className="hero__status-neon" aria-hidden="true">
            {status.short}
          </strong>{' '}
          <span className="hero__status-detail">
            <span className="hero__status-sep" aria-hidden="true">
              ·{' '}
            </span>
            {status.detail}
          </span>
        </p>
        <p className="eyebrow hero__eyebrow">Hamburguesas clásicas e insignias</p>
        <h1 id="hero-title" className="hero__title">
          <span className="hero__title-top">Hoy no</span> <span className="hero__title-main">cocinas</span>
        </h1>
        <p className="hero__cook">
          <CookingGriddle />
          <span className="hero__cook-text">
            Nosotros <b>sí.</b>
          </span>
        </p>
        <p className="hero__lead">Descubre nuestras hamburguesas clásicas y especialidades.</p>
        <div className="hero__actions">
          <a className="btn" href="#menu">
            Explorar menú
            <ArrowDownIcon size={20} />
          </a>
        </div>
        <ul className="hero__facts" aria-label="En cada hamburguesa">
          <li>Papas fritas incluidas</li>
        </ul>
      </div>

      <div className="checker hero__checker" aria-hidden="true" />
    </section>
  );
}
