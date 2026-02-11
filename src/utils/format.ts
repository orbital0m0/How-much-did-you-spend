import { format, parseISO } from 'date-fns';
import { ko } from 'date-fns/locale';

export const formatCurrency = (
  amount: number,
  currency: 'KRW' | 'USD' | 'EUR' | 'JPY' = 'KRW',
  displayUnit: 'unit' | 'thousand' | 'tenThousand' = 'unit'
): string => {
  let displayAmount = amount;
  let suffix = '';

  if (displayUnit === 'thousand') {
    displayAmount = amount / 1000;
    suffix = '천';
  } else if (displayUnit === 'tenThousand') {
    displayAmount = amount / 10000;
    suffix = '만';
  }

  const symbols: Record<string, string> = {
    KRW: '₩',
    USD: '$',
    EUR: '€',
    JPY: '¥',
  };

  const formatted = new Intl.NumberFormat('ko-KR', {
    maximumFractionDigits: displayUnit === 'unit' ? 0 : 1,
  }).format(displayAmount);

  return `${symbols[currency]}${formatted}${suffix}`;
};

export const formatDate = (dateString: string, formatStr: string = 'yyyy년 M월 d일'): string => {
  try {
    const date = parseISO(dateString);
    return format(date, formatStr, { locale: ko });
  } catch {
    return dateString;
  }
};

export const formatShortDate = (dateString: string): string => {
  return formatDate(dateString, 'M월 d일');
};

export const formatMonthYear = (dateString: string): string => {
  return formatDate(dateString, 'yyyy년 M월');
};

export const getMonthKey = (date: Date): string => {
  return format(date, 'yyyy-MM');
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
};
