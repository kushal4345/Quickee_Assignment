import { detectCardBrand, formatCardNumber } from '../../lib/cardBrand';
import { formatExpiryInput, isValidLuhn, validateCardExpiry } from '../../lib/validators';
import './PaymentMethods.css';

export interface CardDraft {
  number: string;
  expiry: string;
  cvv: string;
  name: string;
}

interface CardFormProps {
  draft: CardDraft;
  onChange: (next: CardDraft) => void;
}

export function CardForm({ draft, onChange }: CardFormProps) {
  const brandInfo = detectCardBrand(draft.number);
  const digits = draft.number.replace(/\D/g, '');
  const numberInvalid = digits.length >= 13 && !isValidLuhn(digits);
  const expiryResult = validateCardExpiry(draft.expiry);
  const expiryInvalid = draft.expiry.length === 5 && !expiryResult.valid;
  const cvvInvalid =
    draft.cvv.length > 0 && draft.cvv.length !== brandInfo.cvvLength;

  return (
    <div>
      <div className="calm-field">
        <label htmlFor="card-number" className="calm-label">
          Card Number
        </label>
        <div className="card-number-wrap">
          <input
            id="card-number"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="calm-input mono"
            style={{ width: '100%', paddingRight: 96 }}
            placeholder="4111 1111 1111 1111"
            value={draft.number}
            onChange={(e) =>
              onChange({ ...draft, number: formatCardNumber(e.target.value) })
            }
            aria-invalid={numberInvalid}
          />
          <span className="card-brand-pill">{brandInfo.label}</span>
        </div>
        {numberInvalid && (
          <span className="calm-error" role="alert">
            Card number failed Luhn check.
          </span>
        )}
      </div>

      <div className="calm-grid-2">
        <div className="calm-field">
          <label htmlFor="card-expiry" className="calm-label">
            Expiry (MM/YY)
          </label>
          <input
            id="card-expiry"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className="calm-input mono"
            placeholder="08/28"
            value={draft.expiry}
            onChange={(e) =>
              onChange({ ...draft, expiry: formatExpiryInput(e.target.value) })
            }
            aria-invalid={expiryInvalid}
          />
          {expiryInvalid && (
            <span className="calm-error" role="alert">
              {expiryResult.error}
            </span>
          )}
        </div>

        <div className="calm-field">
          <label htmlFor="card-cvv" className="calm-label">
            CVV ({brandInfo.cvvLength} digits)
          </label>
          <input
            id="card-cvv"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={brandInfo.cvvLength}
            className="calm-input mono"
            placeholder="•••"
            value={draft.cvv}
            onChange={(e) =>
              onChange({ ...draft, cvv: e.target.value.replace(/\D/g, '') })
            }
            aria-invalid={cvvInvalid}
          />
          {cvvInvalid && (
            <span className="calm-error" role="alert">
              Enter {brandInfo.cvvLength} digits.
            </span>
          )}
        </div>
      </div>

      <div className="calm-field" style={{ marginBottom: 0 }}>
        <label htmlFor="card-name" className="calm-label">
          Name on Card
        </label>
        <input
          id="card-name"
          type="text"
          autoComplete="off"
          className="calm-input"
          placeholder="AARAV MENON"
          value={draft.name}
          onChange={(e) => onChange({ ...draft, name: e.target.value })}
        />
      </div>
    </div>
  );
}
