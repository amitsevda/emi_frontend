import type { FC } from "react";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import type { Installment, PaymentHistoryTab } from "./types";
import { formatDate, formatMoney, getStatusStyle } from "./utils";

interface PaymentHistoryProps {
  payments: Installment[];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
  status: PaymentHistoryTab;
  search: string;
  loading: boolean;
  searchLoading: boolean;
  error: string;
  getCustomerName: (payment: Installment) => string;
  onSearchChange: (search: string) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onStatusChange: (status: PaymentHistoryTab) => void;
  onRetry: () => void;
}

const PaymentHistory: FC<PaymentHistoryProps> = ({
  payments,
  total,
  totalPages,
  page,
  limit,
  status,
  search,
  loading,
  searchLoading,
  error,
  getCustomerName,
  onSearchChange,
  onPageChange,
  onLimitChange,
  onStatusChange,
  onRetry,
}) => {
  const firstVisiblePage = Math.max(1, Math.min(page - 2, totalPages - 4));
  const visiblePages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => firstVisiblePage + index
  );

  return (
    <section className="rounded-2xl border bg-white p-5 shadow-sm">
      <header className="mb-5">
        <h2 className="text-lg font-bold">Payment History</h2>
        <p className="mt-1 text-sm text-slate-500">
          All repayment installment records.
        </p>
      </header>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(["All", "Paid", "Pending"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => onStatusChange(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                status === tab
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          Rows per page
          <select
            value={limit}
            onChange={(event) => onLimitChange(Math.min(Number(event.target.value), 20))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search payment history..."
            aria-label="Search payment history"
            className="w-full rounded-xl border py-2 pl-10 pr-10 outline-none focus:ring-2 focus:ring-blue-100"
          />
          {searchLoading && (
            <Loader2
              className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-600"
              size={17}
              aria-label="Searching payment history"
            />
          )}
        </div>
      </div>

      <div className="min-h-[560px] overflow-x-auto" aria-busy={loading}>
        <table className="w-full min-w-[750px] text-left">
          <thead>
            <tr className="border-b text-sm text-slate-500">
              <th className="pb-4">Payment ID</th>
              <th className="pb-4">Customer Name</th>
              <th className="pb-4">Loan ID</th>
              <th className="pb-4">Installment</th>
              <th className="pb-4">Amount</th>
              <th className="pb-4">Due Date</th>
              <th className="pb-4">Paid Date</th>
              <th className="pb-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="border-b last:border-0 hover:bg-slate-50/70"
              >
                <td className="py-4 text-sm">{payment.id}</td>
                <td className="py-4 text-sm font-semibold">
                  {getCustomerName(payment)}
                </td>
                <td className="py-4 text-sm">{payment.loan_id}</td>
                <td className="py-4 text-sm">#{payment.installment_number}</td>
                <td className="py-4 text-sm font-semibold">
                  {formatMoney(Number(payment.amount))}
                </td>
                <td className="py-4 text-sm">{formatDate(payment.due_date)}</td>
                <td className="py-4 text-sm">{formatDate(payment.paid_at)}</td>
                <td className="py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                      payment.status
                    )}`}
                  >
                    {payment.status}
                  </span>
                </td>
              </tr>
            ))}
            {loading && payments.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="h-[560px] text-center align-middle text-slate-500"
                >
                  <span className="inline-flex items-center gap-3">
                    <Loader2 className="animate-spin text-blue-600" size={20} />
                    Loading payment history...
                  </span>
                </td>
              </tr>
            ) : !loading && error ? (
              <tr>
                <td colSpan={8} className="py-8 text-center">
                  <p className="mb-3 text-sm text-red-600">{error}</p>
                  <button
                    onClick={onRetry}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Try again
                  </button>
                </td>
              </tr>
            ) : null}
            {!loading && !error && payments.length === 0 && (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-400">
                  No matching payment records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <footer className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          {total === 0
            ? "No records to show"
            : `Showing ${(page - 1) * limit + 1}–${Math.min(
                (page - 1) * limit + payments.length,
                total
              )} of ${total} payments`}
        </p>
        <nav
          aria-label="Payment history pages"
          className="flex items-center gap-1"
        >
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1 || loading}
            aria-label="Previous page"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} />
          </button>
          {visiblePages.map((visiblePage) => (
            <button
              type="button"
              key={visiblePage}
              onClick={() => onPageChange(visiblePage)}
              aria-current={visiblePage === page ? "page" : undefined}
              className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold ${
                visiblePage === page
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {visiblePage}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages || loading}
            aria-label="Next page"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={18} />
          </button>
        </nav>
      </footer>
    </section>
  );
};

export default PaymentHistory;
