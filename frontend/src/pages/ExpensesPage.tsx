import { TypedTransactionsView } from '../components/transactions/TypedTransactionsView';

export function ExpensesPage() {
  return (
    <TypedTransactionsView
      type="expense"
      heading="Expense History"
      subheading="Monitor daily spending across food, transport, bills, and more."
      addButtonLabel="Add Expense"
      emptyTitle="No expenses recorded yet"
      emptyDescription="Record your daily expenses to see category breakdowns and spending trends."
    />
  );
}
