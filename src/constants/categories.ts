import {
  Utensils,
  Bus,
  ShoppingBag,
  Film,
  Home,
  Smartphone,
  Heart,
  Hospital,
  MoreHorizontal,
  Wallet,
  Briefcase,
  Gift
} from 'lucide-react';

export const expenseCategories = [
  { id: '식비', name: '식비', icon: Utensils, color: '#FF6B6B' },
  { id: '교통비', name: '교통비', icon: Bus, color: '#4ECDC4' },
  { id: '쇼핑', name: '쇼핑', icon: ShoppingBag, color: '#FFE66D' },
  { id: '문화생활', name: '문화생활', icon: Film, color: '#95E1D3' },
  { id: '주거', name: '주거', icon: Home, color: '#A8E6CF' },
  { id: '통신', name: '통신', icon: Smartphone, color: '#DCD6F7' },
  { id: '보험', name: '보험', icon: Heart, color: '#F38181' },
  { id: '의료', name: '의료', icon: Hospital, color: '#AA96DA' },
  { id: '기타', name: '기타', icon: MoreHorizontal, color: '#BDBDBD' },
] as const;

export const incomeCategories = [
  { id: '월급', name: '월급', icon: Wallet, color: '#4CAF50' },
  { id: '부수입', name: '부수입', icon: Briefcase, color: '#2196F3' },
  { id: '용돈', name: '용돈', icon: Gift, color: '#FF9800' },
  { id: '기타', name: '기타', icon: MoreHorizontal, color: '#9E9E9E' },
] as const;

export const getCategoryInfo = (categoryId: string, type: 'income' | 'expense') => {
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  return categories.find(c => c.id === categoryId) || categories[categories.length - 1];
};

