export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  paymentMethod: 'card' | 'cash';
  installment?: number;
}

export interface FixedExpense {
  id: string;
  category: string;
  name: string;
  amount: number;
  paymentDay: number;
  paymentMethod: 'card' | 'cash';
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  imageUrl?: string;
}

export interface Settings {
  currency: 'KRW' | 'USD' | 'EUR' | 'JPY';
  displayUnit: 'unit' | 'thousand' | 'tenThousand';
  theme: 'light' | 'dark';
}

export type ExpenseCategory =
  | '식비'
  | '교통비'
  | '쇼핑'
  | '문화생활'
  | '주거'
  | '통신'
  | '보험'
  | '의료'
  | '기타';

export interface Profile {
  name: string;
  email: string;
}

export type IncomeCategory =
  | '월급'
  | '부수입'
  | '용돈'
  | '기타';
