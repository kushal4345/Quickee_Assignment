import { useMemo, useState } from 'react';
import banksData from '../../data/banks.json';
import type { Bank } from '../../types';
import './PaymentMethods.css';

const banks = banksData as Bank[];

interface NetBankingFormProps {
  selectedBankId: string;
  onSelect: (bankId: string) => void;
}

export function NetBankingForm({ selectedBankId, onSelect }: NetBankingFormProps) {
  const [query, setQuery] = useState('');
  const popularBanks = useMemo(() => banks.filter((b) => b.popular), []);
  const filteredBanks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return banks;
    return banks.filter(
      (b) => b.name.toLowerCase().includes(q) || b.shortCode.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div>
      <div className="bank-tiles" role="group" aria-label="Popular banks">
        {popularBanks.map((bank) => (
          <button
            key={bank.id}
            type="button"
            className="tile-btn"
            aria-pressed={selectedBankId === bank.id}
            onClick={() => onSelect(bank.id)}
          >
            {bank.shortCode}
          </button>
        ))}
      </div>

      <div className="calm-field" style={{ marginBottom: 0 }}>
        <label htmlFor="bank-search" className="calm-label">
          Search all banks
        </label>
        <input
          id="bank-search"
          type="search"
          className="calm-input"
          placeholder="Search HDFC, SBI, Federal..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="bank-search-list" role="listbox" aria-label="Bank directory">
          {filteredBanks.map((bank) => (
            <button
              key={bank.id}
              type="button"
              role="option"
              aria-selected={selectedBankId === bank.id}
              aria-pressed={selectedBankId === bank.id}
              className="bank-list-item"
              onClick={() => onSelect(bank.id)}
            >
              <span>{bank.name}</span>
              <span className="mono" style={{ fontSize: 12 }}>
                {bank.shortCode}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
