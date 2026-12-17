import { formatINR } from '../../lib/money';
import { COD_MAX_PAYABLE, isCodEligible } from '../../lib/pricing';
import './PaymentMethods.css';

interface CODPanelProps {
  amountPayable: number;
}

export function CODPanel({ amountPayable }: CODPanelProps) {
  const eligible = isCodEligible(amountPayable);

  if (!eligible) {
    return (
      <div className="cod-box cod-box--blocked" role="alert">
        <strong>Cash on Delivery unavailable.</strong> COD is only supported for orders strictly
        under {formatINR(COD_MAX_PAYABLE)} (your total is {formatINR(amountPayable)}). Choose UPI,
        Card, or Net Banking.
      </div>
    );
  }

  return (
    <div className="cod-box">
      <strong>Pay on Orbital Handover ({formatINR(amountPayable)}).</strong> Pay via cash or
      UPI QR when our courier arrives at your launchpad.
    </div>
  );
}
