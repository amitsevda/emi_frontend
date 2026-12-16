
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Plus, Eye, Search } from "lucide-react";

import { getAllLoans } from "../services/api";
import type { RootState, AppDispatch } from "../app/store";
import { setLoans } from "../features/loans/loanSlice";

const Loans: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { loans } = useSelector((state: RootState) => state.loans);

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch all loans
  const fetchLoans = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllLoans();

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
    } catch (error: any) {
      console.error("Error fetching loans:", error);

      setError(
        error.response?.data?.message || "Failed to fetch loans."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  // Search functionality
  const filteredLoans = loans.filter((loan) => {
    const search = searchTerm.toLowerCase();

    return (
      (loan.fullName || "").toLowerCase().includes(search) ||
      (loan.phone || "").includes(search) ||
      (loan.email || "").toLowerCase().includes(search) ||
      loan.id.toString().includes(search) ||
      loan.status.toLowerCase().includes(search)
    );
  });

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

        {/* Search */}
        <div className="relative max-w-sm mb-6">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />

          <input
            type="text"
            placeholder="Search loan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="text-red-600 bg-red-50 p-3 rounded-xl mb-4">
            {error}

            <button
              onClick={fetchLoans}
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
                    Loading loans...
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-slate-500">
                    No loans found.
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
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

        {/* Total */}
        <div className="mt-5 text-sm text-slate-500">
          Showing {filteredLoans.length} of {loans.length} loans
        </div>

      </div>
    </div>
  );
};

export default Loans;
