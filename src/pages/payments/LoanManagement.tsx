import type { FC } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Search,
} from "lucide-react";
import type { Loan } from "./types";
import { formatDate, formatMoney } from "./utils";

interface LoanManagementProps {
  loans: Loan[];
  search: string;
  onSearchChange: (value: string) => void;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  loading: boolean;
  error: string;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onRetry: () => void;
  onSelectLoan: (loan: Loan) => void;
}

const LoanManagement: FC<LoanManagementProps> = ({
  loans,
  search,
  onSearchChange,
  total,
  page,
  limit,
  totalPages,
  loading,
  error,
  onPageChange,
  onLimitChange,
  onRetry,
  onSelectLoan,
}) => (
  <section className="rounded-2xl border bg-white p-5 shadow-sm">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold">Loan EMI Management</h2>
        <p className="text-sm text-slate-500">
          View loan-wise installment and repayment details.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search customer or loan..."
            aria-label="Search EMI management records"
            className="w-full rounded-xl border py-3 pl-10 pr-10 outline-none focus:ring-2 focus:ring-blue-100"
          />
          {loading && (
            <Loader2
              className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-600"
              size={17}
              aria-label="Loading EMI management records"
            />
          )}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          Rows per page
          <select
            value={limit}
            onChange={(event) => onLimitChange(Number(event.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>
    </div>

    {error && (
      <div className="mb-4 rounded-xl bg-red-50 p-3 text-red-600">
        {error}
        <button onClick={onRetry} className="ml-2 font-semibold underline">
          Retry
        </button>
      </div>
    )}

    <div className="overflow-x-auto" aria-busy={loading}>
      <table className="w-full min-w-[950px] text-left">
        <thead>
          <tr className="border-b text-sm text-slate-500">
            <th className="pb-4">Customer</th>
            <th className="pb-4">Loan ID</th>
            <th className="pb-4">EMI Amount</th>
            <th className="pb-4">Paid</th>
            <th className="pb-4">Pending</th>
            <th className="pb-4">Outstanding</th>
            <th className="pb-4">Next Due Date</th>
            <th className="pb-4">Status</th>
            <th className="pb-4">Action</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={9} className="py-8 text-center text-slate-500">
                Loading EMI management records...
              </td>
            </tr>
          ) : !error ? (
            loans.map((loan) => {
              const completed = loan.pendingInstallments === 0;

              return (
                <tr key={loan.id} className="border-b last:border-0">
                  <td className="py-4 text-sm font-semibold">
                    {loan.customer}
                  </td>
                  <td className="py-4 text-sm">{loan.id}</td>
                  <td className="py-4 text-sm font-semibold">
                    {formatMoney(loan.emi)}
                  </td>
                  <td className="py-4 text-sm text-green-600">
                    {loan.paidInstallments}
                  </td>
                  <td className="py-4 text-sm text-orange-600">
                    {loan.pendingInstallments}
                  </td>
                  <td className="py-4 text-sm font-semibold">
                    {formatMoney(loan.outstanding)}
                  </td>
                  <td className="py-4 text-sm">{formatDate(loan.dueDate)}</td>
                  <td className="py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        completed
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {completed ? "Fully Paid" : "Active"}
                    </span>
                  </td>
                  <td className="py-4">
                    <button
                      onClick={() => onSelectLoan(loan)}
                      className="rounded-lg border p-2 text-slate-600 hover:bg-slate-100"
                      title="View loan schedule"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              );
            })
          ) : null}
          {!loading && !error && loans.length === 0 && (
            <tr>
              <td colSpan={9} className="py-8 text-center text-slate-400">
                No loan records found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>

    <footer className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        {total === 0
          ? "No loans to show"
          : `Showing ${(page - 1) * limit + 1}–${Math.min(
              (page - 1) * limit + limit,
              total
            )} of ${total} loans`}
      </p>
      <nav aria-label="EMI management pages" className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1 || loading}
          aria-label="Previous page"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={18} />
        </button>
        <span className="px-3 text-sm text-slate-600">
          Page {page} of {totalPages}
        </span>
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

export default LoanManagement;
