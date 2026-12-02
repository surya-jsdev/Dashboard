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
