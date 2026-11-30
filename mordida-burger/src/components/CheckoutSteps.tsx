import { useState, type ReactNode, type RefObject } from 'react';
import { business } from '../config';
import {
  ADDRESS_MAX_LENGTH,
  cashAmount,
  cashSuggestions,
  cashTooLow,
  type CashChoice,
  type Checkout,
  type DeliveryMethod,
  type PaymentMethod,
} from '../lib/checkout';
import { formatPrice } from '../lib/money';
import { BankTransferCard } from './BankTransferCard';
import { BankIcon, CashIcon, CheckIcon, HomeIcon, LocateIcon, PinIcon, StoreIcon } from './Icons';
import './CheckoutSteps.css';

type Update = (patch: Partial<Checkout>) => void;
type HeadingRef = RefObject<HTMLHeadingElement | null>;

const STEP_LABELS = ['Entrega', 'Pago', 'Enviar'] as const;
/** Más de esto (en metros) y avisamos que la ubicación es aproximada. */
const APPROX_METERS = 150;

/** Barra de progreso, "Paso N de 3" y la pregunta del paso (recibe el foco al cambiar de paso). */
export function StepIntro({ index, title, headingRef }: { index: 1 | 2 | 3; title: string; headingRef: HeadingRef }) {
  return (
    <div className="checkout__intro">
      <div className="checkout__bar" aria-hidden="true">
        {STEP_LABELS.map((label, i) => (
          <span key={label} className={i < index ? 'is-done' : undefined} />
        ))}
      </div>
      <p className="checkout__count">
        <b>
          Paso {index} de {STEP_LABELS.length}
        </b>{' '}
        · {STEP_LABELS[index - 1]}
      </p>
      <h3 id={`checkout-q${index}`} className="checkout__title" ref={headingRef} tabIndex={-1}>
        {title}
      </h3>
    </div>
  );
}

interface Option<T> {
  value: T;
  label: string;
  icon?: ReactNode;
}

/** Botones de opción única con radios nativos (flechas para moverse, lectores de pantalla). */
function Segmented<T extends string | number>(props: {
  name: string;
  labelledBy: string;
  value: T | null;
  options: Option<T>[];
  onChange: (value: T) => void;
  variant?: 'chips';
}) {
  const { name, labelledBy, value, options, onChange, variant } = props;
  return (
    <div className={`seg${variant ? ` seg--${variant}` : ''}`} role="radiogroup" aria-labelledby={labelledBy}>
      {options.map((o) => (
        <label key={String(o.value)} className="seg__opt">
          <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span>
            {o.icon}
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

const DELIVERY_OPTIONS: Option<DeliveryMethod>[] = [
  {
    value: 'pickup',
    label: 'Retiro en el local',
    icon: <StoreIcon size={18} />,
  },
  { value: 'delivery', label: 'A domicilio', icon: <HomeIcon size={18} /> },
];

type GeoStatus = 'idle' | 'locating' | 'denied' | 'error';

export function DeliveryStep({
  checkout,
  update,
  headingRef,
}: {
  checkout: Checkout;
  update: Update;
  headingRef: HeadingRef;
}) {
  const [geo, setGeo] = useState<GeoStatus>('idle');
  const canLocate = typeof navigator !== 'undefined' && 'geolocation' in navigator;
  const locating = geo === 'locating';

  const locate = () => {
    setGeo('locating');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        update({
          location: {
            lat: coords.latitude,
            lng: coords.longitude,
            accuracy: coords.accuracy,
          },
        });
        setGeo('idle');
      },
      (err) => setGeo(err.code === err.PERMISSION_DENIED ? 'denied' : 'error'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  const accuracy = checkout.location?.accuracy;
  const approx = accuracy !== undefined && accuracy > APPROX_METERS;

  return (
    <>
      <StepIntro index={1} title="¿Cómo lo recibes?" headingRef={headingRef} />
      <Segmented
        name="checkout-delivery"
        labelledBy="checkout-q1"
        value={checkout.delivery}
        options={DELIVERY_OPTIONS}
        onChange={(delivery) => update({ delivery })}
      />

      {checkout.delivery === 'pickup' && (
        <div className="place">
          <span className="place__icon">
            <PinIcon size={18} />
          </span>
          <div>
            <b>Retiras en el local</b>
            <small>{business.address}</small>
          </div>
        </div>
      )}

      {checkout.delivery === 'delivery' && (
        <>
          {canLocate &&
            (checkout.location ? (
              <div className="locate is-done">
                <span className="locate__icon">
                  <CheckIcon size={20} />
                </span>
                <span className="locate__text">
                  <b>Ubicación agregada</b>
                  <small>
                    {approx
                      ? `Aproximada (±${Math.round(accuracy)} m): agrega una referencia`
                      : 'Va como enlace de Google Maps'}
                  </small>
                </span>
                <button type="button" className="locate__action" onClick={locate} disabled={locating}>
                  {locating ? 'Buscando…' : 'Cambiar'}
                  <span className="sr-only"> la ubicación</span>
                </button>
              </div>
            ) : (
              <button type="button" className="locate" onClick={locate} disabled={locating}>
                <span className="locate__icon">
                  <LocateIcon size={20} />
                </span>
                <span className="locate__text">
                  <b>{locating ? 'Buscando tu ubicación…' : 'Enviar mi ubicación'}</b>
                  <small>
                    {locating ? 'Acepta el permiso si el celular te lo pide' : 'Toca y el celular te pide permiso'}
                  </small>
                </span>
              </button>
            ))}
          {(geo === 'denied' || geo === 'error') && (
            <p className="checkout__error" role="alert">
              {geo === 'denied'
                ? 'Tu celular no dio acceso a la ubicación. Actívala en los ajustes o escribe tu dirección.'
                : 'No pudimos obtener tu ubicación. Intenta de nuevo o escribe tu dirección.'}
            </p>
          )}
          <input
            className="field checkout__address"
            aria-label="Dirección o referencia"
            placeholder="Dirección o referencia"
            autoComplete="street-address"
            maxLength={ADDRESS_MAX_LENGTH}
            value={checkout.address}
            onChange={(e) => update({ address: e.target.value })}
          />
        </>
      )}
    </>
  );
}

/** "$15.00" → "$15" para los botones de billetes. */
const shortPrice = (cents: number) => formatPrice(cents).replace(/\.00$/, '');

export function PaymentStep(props: { checkout: Checkout; update: Update; total: number; headingRef: HeadingRef }) {
  const { checkout, update, total, headingRef } = props;
  const options: Option<PaymentMethod>[] = [
    ...(business.transfer
      ? [
          {
            value: 'transfer' as const,
            label: 'Transferencia',
            icon: <BankIcon size={18} />,
          },
        ]
      : []),
    { value: 'cash', label: 'Efectivo', icon: <CashIcon size={18} /> },
  ];
  const cashOptions: Option<CashChoice>[] = [
    { value: 'exact', label: 'Exacto' },
    ...cashSuggestions(total).map((amount) => ({
      value: amount,
      label: shortPrice(amount),
    })),
    { value: 'other', label: 'Otro' },
  ];
  const amount = cashAmount(checkout);
  const tooLow = cashTooLow(checkout, total);

  return (
    <>
      <StepIntro index={2} title="¿Cómo pagas?" headingRef={headingRef} />
      <Segmented
        name="checkout-payment"
        labelledBy="checkout-q2"
        value={checkout.payment}
        options={options}
        onChange={(payment) => update({ payment })}
      />

      {checkout.payment === 'transfer' && <BankTransferCard total={total} />}

      {checkout.payment === 'cash' &&
        (checkout.delivery === 'pickup' ? (
          <div className="cash">
            <p className="cash__q">Pagas en efectivo al retirar tu pedido.</p>
          </div>
        ) : (
          <div className="cash">
            <p className="cash__q" id="cash-q">
              ¿Con cuánto pagas?
            </p>
            <Segmented
              name="checkout-cash"
              labelledBy="cash-q"
              variant="chips"
              value={checkout.cashChoice}
              options={cashOptions}
              onChange={(cashChoice) => update({ cashChoice })}
            />
            {checkout.cashChoice === 'other' && (
              <input
                className="field cash__other"
                inputMode="decimal"
                aria-label="Monto con el que pagas, en dólares"
                placeholder="¿Con cuánto? Ej.: 25"
                maxLength={8}
                value={checkout.cashOther}
                onChange={(e) => update({ cashOther: e.target.value })}
              />
            )}
            {tooLow ? (
              <p className="checkout__error" role="alert">
                Ese monto es menor que el total ({formatPrice(total)}).
              </p>
            ) : (
              typeof amount === 'number' &&
              amount > total && <p className="cash__change">Te llevamos {formatPrice(amount - total)} de cambio.</p>
            )}
          </div>
        ))}
    </>
  );
}

/** Resumen de entrega y pago en el último paso, con "Cambiar" para volver a cada uno. */
export function CheckoutRecap(props: {
  checkout: Checkout;
  total: number;
  onEdit: (step: 'delivery' | 'payment') => void;
}) {
  const { checkout, total, onEdit } = props;
  const pickup = checkout.delivery === 'pickup';
  const amount = cashAmount(checkout);

  const deliveryDetail = pickup
    ? business.address
    : [checkout.location && 'Ubicación agregada', checkout.address.trim()].filter(Boolean).join(' · ');

  let payTitle = 'Transferencia';
  let payDetail = business.transfer ? `${business.transfer.bank} · ${business.transfer.number}` : '';
  if (checkout.payment === 'cash') {
    payTitle = pickup ? 'Efectivo al retirar' : 'Efectivo al recibir';
    payDetail =
      pickup || amount === null
        ? ''
        : amount === 'exact' || amount === total
          ? 'Monto exacto'
          : `Pagas con ${formatPrice(amount)} · cambio ${formatPrice(amount - total)}`;
  }

  const rows = [
    {
      key: 'delivery' as const,
      icon: pickup ? <StoreIcon size={18} /> : <HomeIcon size={18} />,
      title: pickup ? 'Retiro en el local' : 'A domicilio',
      detail: deliveryDetail,
      edit: 'la entrega',
    },
    {
      key: 'payment' as const,
      icon: checkout.payment === 'cash' ? <CashIcon size={18} /> : <BankIcon size={18} />,
      title: payTitle,
      detail: payDetail,
      edit: 'el pago',
    },
  ];

  return (
    <ul className="recap">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="recap__icon">{r.icon}</span>
          <div className="recap__text">
            <b>{r.title}</b>
            {r.detail && <small>{r.detail}</small>}
          </div>
          <button type="button" className="recap__edit" onClick={() => onEdit(r.key)}>
            Cambiar<span className="sr-only"> {r.edit}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
