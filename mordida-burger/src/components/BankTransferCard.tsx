import { useEffect, useState } from 'react';
import { business } from '../config';
import { asset } from '../lib/asset';
import { copyText } from '../lib/clipboard';
import { formatPrice } from '../lib/money';
import { CheckIcon, CopyIcon } from './Icons';
import './BankTransferCard.css';

type Field = 'number' | 'id' | 'amount';

/** Datos para pagar por transferencia, con botones para copiar el número, la cédula y el monto. */
export function BankTransferCard({ total }: { total: number }) {
  const transfer = business.transfer;
  const [copied, setCopied] = useState<Field | null>(null);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  if (!transfer) return null;

  const copy = async (field: Field, text: string) => {
    if (await copyText(text)) setCopied(field);
  };
  const initials = transfer.bank
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2);

  const iconButton = (field: Field, text: string, label: string) => (
    <button type="button" className="transfer__icon-btn" onClick={() => copy(field, text)} aria-label={label}>
      {copied === field ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
    </button>
  );

  return (
    <section className="transfer" aria-labelledby="transfer-title">
      <header className="transfer__head">
        {transfer.logo ? (
          <img className="transfer__logo" src={asset(transfer.logo)} width="44" height="44" alt="" />
        ) : (
          <span className="transfer__logo transfer__logo--initials" aria-hidden="true">
            {initials}
          </span>
        )}
        <div>
          <h3 id="transfer-title">Paga por transferencia</h3>
          <p>
            {transfer.bank} · {transfer.accountType}
          </p>
        </div>
      </header>

      <div className="transfer__account">
        <span className="transfer__label">Número de cuenta</span>
        <div className="transfer__account-row">
          <b>{transfer.number}</b>
          <button type="button" className="transfer__copy" onClick={() => copy('number', transfer.number)}>
            {copied === 'number' ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
            {copied === 'number' ? 'Copiado' : 'Copiar'}
            <span className="sr-only"> el número de cuenta</span>
          </button>
        </div>
      </div>

      <dl className="transfer__rows">
        <div>
          <dt>Titular</dt>
          <dd>{transfer.holder}</dd>
        </div>
        <div>
          <dt>Cédula</dt>
          <dd>
            {transfer.idNumber}
            {iconButton('id', transfer.idNumber, 'Copiar la cédula')}
          </dd>
        </div>
        <div className="transfer__amount">
          <dt>Monto a transferir</dt>
          <dd>
            {formatPrice(total)}
            {iconButton('amount', (total / 100).toFixed(2), 'Copiar el monto')}
          </dd>
        </div>
      </dl>

      <ol className="transfer__steps">
        <li>
          <span>Copia el número de cuenta</span>
        </li>
        <li>
          <span>
            Transfiere <b>{formatPrice(total)}</b> desde la app de tu banco
          </span>
        </li>
        <li>
          <span>Envía tu pedido y la captura del comprobante por WhatsApp</span>
        </li>
      </ol>

      <span className="sr-only" role="status">
        {copied ? 'Copiado' : ''}
      </span>
    </section>
  );
}
