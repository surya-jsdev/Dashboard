export const TRANSACTION_TYPES = ['income', 'expense'] as const;

export const INCOME_SOURCES = [
  'Salary',
  'Freelancing',
  'Business',
  'Other',
] as const;

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Entertainment',
  'Health',
  'Education',
  'Other',
] as const;

export const MAX_DESCRIPTION_LENGTH = 200;

export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#10b981',
  Transport: '#3b82f6',
  Shopping: '#8b5cf6',
  Bills: '#f59e0b',
  Entertainment: '#ec4899',
  Health: '#ef4444',
  Education: '#06b6d4',
  Salary: '#10b981',
  Freelancing: '#3b82f6',
  Business: '#6366f1',
  Other: '#64748b',
};
