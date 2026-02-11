import { Settings as SettingsIcon } from 'lucide-react';
import { Settings } from '../../types';

interface CurrencySettingsProps {
  settings: Settings;
  onUpdate: (updates: Partial<Settings>) => void;
}

const currencies = [
  { value: 'KRW', label: 'KRW (₩) - 대한민국 원' },
  { value: 'USD', label: 'USD ($) - 미국 달러' },
  { value: 'EUR', label: 'EUR (€) - 유로' },
  { value: 'JPY', label: 'JPY (¥) - 일본 엔' },
];

const displayUnits = [
  { value: 'unit', label: '1원 단위' },
  { value: 'thousand', label: '1천원 단위' },
  { value: 'tenThousand', label: '1만원 단위' },
];

export default function CurrencySettings({ settings, onUpdate }: CurrencySettingsProps) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
          <SettingsIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">기본 설정</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            통화 설정
          </label>
          <select
            value={settings.currency}
            onChange={(e) => onUpdate({ currency: e.target.value as Settings['currency'] })}
            className="input"
          >
            {currencies.map((currency) => (
              <option key={currency.value} value={currency.value}>
                {currency.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            표시 단위
          </label>
          <select
            value={settings.displayUnit}
            onChange={(e) => onUpdate({ displayUnit: e.target.value as Settings['displayUnit'] })}
            className="input"
          >
            {displayUnits.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
