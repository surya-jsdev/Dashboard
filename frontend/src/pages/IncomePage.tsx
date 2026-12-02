import { TypedTransactionsView } from '../components/transactions/TypedTransactionsView';

export function IncomePage() {
  return (
    <TypedTransactionsView
      type="income"
      heading="Income History"
      subheading="Track salary, freelancing, business, and other earnings."
      addButtonLabel="Add Income"
      emptyTitle="No income recorded yet"
      emptyDescription="Add your salary, freelance payments, or other income sources to track earnings."
    />
  );
}
