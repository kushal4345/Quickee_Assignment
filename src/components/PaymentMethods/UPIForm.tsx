import { validateUPI } from '../../lib/validators';
import './PaymentMethods.css';

const QUICK_APPS = [
  { id: 'gpay', label: 'GPay', suffix: '@okicici' },
  { id: 'phonepe', label: 'PhonePe', suffix: '@ybl' },
  { id: 'paytm', label: 'Paytm', suffix: '@paytm' },
];

interface UPIFormProps {
  upiId: string;
  onChange: (next: string) => void;
}

export function UPIForm({ upiId, onChange }: UPIFormProps) {
  const validation = validateUPI(upiId);
  const showError = upiId.trim().length > 0 && !validation.valid;

  return (
    <div>
      <div className="upi-tiles" role="group" aria-label="Quick UPI apps">
        {QUICK_APPS.map((app) => {
          const active = upiId.endsWith(app.suffix);
          return (
            <button
              key={app.id}
              type="button"
              className="tile-btn"
              aria-pressed={active}
              onClick={() => {
                const handle = upiId.split('@')[0]?.trim() || 'aarav';
                onChange(`${handle}${app.suffix}`);
              }}
            >
              {app.label}
            </button>
          );
        })}
      </div>

      <div className="calm-field">
        <label htmlFor="upi-id-input" className="calm-label">
          UPI ID / VPA
        </label>
        <input
          id="upi-id-input"
          type="text"
          className="calm-input mono"
          placeholder="name@okaxis (or fail@upi to test failure)"
          value={upiId}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={showError}
          aria-describedby={showError ? 'upi-error' : undefined}
        />
        {showError && (
          <span id="upi-error" className="calm-error" role="alert">
            {validation.error}
          </span>
        )}
      </div>
    </div>
  );
}
