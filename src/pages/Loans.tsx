
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ChevronLeft, ChevronRight, Eye, Loader2, Search } from "lucide-react";

import { getAllLoans } from "../services/api";
import type { RootState, AppDispatch } from "../app/store";
import { setLoans } from "../features/loans/loanSlice";

const Loans: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { loans } = useSelector((state: RootState) => state.loans);

  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchTerm]);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchLoans = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getAllLoans(page, limit, status, debouncedSearch);
        const safeTotalPages = Math.max(1, response.pagination.totalPages);

        if (!isCurrentRequest) return;

        if (page > safeTotalPages) {
          setTotalPages(safeTotalPages);
          setPage(safeTotalPages);
          return;
        }

        const formattedLoans = response.loans.map((loan: any) => ({
          id: loan.id,
          customerId: loan.customer_id,
          principalAmount: Number(loan.principal_amount),
          interestRate: Number(loan.flat_interest_rate),
          tenureMonths: loan.tenure_months,
          emiAmount: Number(loan.monthly_emi),
          status: loan.status,
          interestAmount: Number(loan.interest_amount),
          totalRepayment: Number(loan.total_repayment),
          disbursedAt: loan.disbursed_at,
          createdAt: loan.created_at,
          updatedAt: loan.updated_at,
          fullName: loan.full_name,
          email: loan.email,
          phone: loan.phone,
        }));

        dispatch(setLoans(formattedLoans));
        setTotal(response.pagination.totalRecords);
        setTotalPages(safeTotalPages);
      } catch (requestError: any) {
        console.error("Error fetching loans:", requestError);

        if (isCurrentRequest) {
          setError(
            requestError.response?.data?.message || "Failed to fetch loans."
          );
        }
      } finally {
        if (isCurrentRequest) setLoading(false);
      }
    };

    fetchLoans();
    return () => {
      isCurrentRequest = false;
    };
  }, [debouncedSearch, dispatch, limit, page, refreshKey, status]);

  // Currency formatting
  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  // Status styling
  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "disbursed":
      case "active":
        return "bg-blue-100 text-blue-700";

      case "pending":
        return "bg-orange-100 text-orange-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "closed":
        return "bg-purple-100 text-purple-700";

      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Loans
          </h1>

          <p className="text-slate-500 mt-1">
            Manage customer loan applications.
          </p>
        </div>
      </div>

      {/* Loan Table */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">

        {/* Search and filters */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search loan..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setPage(1);
              }}
              aria-label="Search loans"
              className="w-full border rounded-xl pl-10 pr-10 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchTerm.trim() !== debouncedSearch && (
              <Loader2
                className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-600"
                size={17}
                aria-label="Searching loans"
              />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-500">
              Status
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All statuses</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="DISBURSED">Disbursed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CLOSED">Closed</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-500">
              Rows per page
              <select
                value={limit}
                onChange={(event) => {
                  setLimit(Number(event.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </label>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="text-red-600 bg-red-50 p-3 rounded-xl mb-4">
            {error}

            <button
              onClick={() => setRefreshKey((current) => current + 1)}
              className="ml-2 underline font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">

            <thead>
              <tr className="border-b text-sm text-slate-500">
                <th className="pb-4">Loan ID</th>
                <th className="pb-4">Customer</th>
                <th className="pb-4">Amount</th>
                <th className="pb-4">Interest</th>
                <th className="pb-4">Tenure</th>
                <th className="pb-4">EMI</th>
                <th className="pb-4">Status</th>
                <th className="pb-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    <span className="inline-flex items-center gap-2">
                      <Loader2 className="animate-spin text-blue-600" size={18} />
                      Loading loans...
                    </span>
                  </td>
                </tr>
              ) : loans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No loans found.
                  </td>
                </tr>
              ) : (
                loans.map((loan) => (
                  <tr
                    key={loan.id}
                    onClick={() => navigate(`/loans/${loan.id}`)}
                    className="border-b last:border-0 hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="py-4 text-sm font-medium pl-4">
                      {String(loan.id)}
                    </td>

                    <td className="py-4">
                      <div className="text-sm font-semibold text-slate-800">
                        {loan.fullName}
                      </div>

                      <div className="text-xs text-slate-500 mt-1">
                        {loan.phone}
                      </div>
                    </td>

                    <td className="py-4 text-sm">
                      {formatCurrency(loan.principalAmount)}
                    </td>

                    <td className="py-4 text-sm">
                      {loan.interestRate}%
                    </td>

                    <td className="py-4 text-sm">
                      {loan.tenureMonths} Months
                    </td>

                    <td className="py-4 text-sm font-medium">
                      {formatCurrency(loan.emiAmount)}
                    </td>

                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                          loan.status
                        )}`}
                      >
                        {loan.status}
                      </span>
                    </td>

                    <td className="py-4">
                      <button
                        onClick={() => navigate(`/loans/${loan.id}`)}
                        className="text-blue-600 hover:text-blue-800"
                        title="View Loan Details"
                      >
                        <Eye size={19} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

        {/* Pagination */}
        <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            {total === 0
              ? "No loans to show"
              : `Showing ${(page - 1) * limit + 1}–${Math.min(
                  (page - 1) * limit + loans.length,
                  total
                )} of ${total} loans`}
          </p>
          <nav aria-label="Loan pages" className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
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
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              disabled={page >= totalPages || loading}
              aria-label="Next page"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </nav>
        </div>

      </div>
    </div>
  );
};

export default Loans;
