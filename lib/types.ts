export type Category =
  | 'Travel'
  | 'Food & Drinks'
  | 'Software & Tools'
  | 'Office Supplies'
  | 'Marketing'
  | 'Hardware'
  | 'Utilities'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Travel',
  'Food & Drinks',
  'Software & Tools',
  'Office Supplies',
  'Marketing',
  'Hardware',
  'Utilities',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  'Travel': '#6366f1',
  'Food & Drinks': '#f59e0b',
  'Software & Tools': '#3b82f6',
  'Office Supplies': '#10b981',
  'Marketing': '#ec4899',
  'Hardware': '#8b5cf6',
  'Utilities': '#14b8a6',
  'Other': '#6b7280',
};

export type ExpenseStatus = 'pending' | 'approved' | 'flagged';

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  status: ExpenseStatus;
  created_at: string;
  updated_at: string;
  profiles?: Profile;
}
