
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  IndianRupee,
  Clock,
  CheckCircle,
  X,
  Wallet,
  Eye,
} from "lucide-react";

import { getAllRePayments, payEmiInstallment } from "../services/api";
import { toast } from "react-toastify";
import axios from "axios";

interface Installment {
  id: number;
  loan_id: number;
  customer_name: string;
  installment_number: number;
  due_date: string;
  amount: string;
  status: "paid" | "pending" | "overdue";
  paid_at: string | null;
  created_at: string;
}

interface Loan {
  id: number;
  customer: string;
  emi: number;
  totalAmount: number;
  totalInstallments: number;
  paidInstallments: number;
  pendingInstallments: number;
  outstanding: number;
  dueDate: string | null;
  installments: Installment[];
}

const formatMoney = (amount: number) =>
  `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string | null) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Payments: React.FC = () => {
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  const [activeTab, setActiveTab] = useState<
    "All" | "Paid" | "Pending"
  >("All");

  // Fetch repayment schedules
  const fetchRepayments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllRePayments();

      setInstallments(response.installments || []);
    } catch (error: any) {
      console.error("Error fetching repayment schedules:", error);

      setError(
        error.response?.data?.message ||
        "Failed to fetch repayment schedules."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepayments();
  }, []);

  // Group installments by loan ID
  const loans = useMemo<Loan[]>(() => {
    const groupedLoans = new Map<number, Installment[]>();

    installments.forEach((installment) => {
      const existing = groupedLoans.get(installment.loan_id) || [];

      groupedLoans.set(installment.loan_id, [
        ...existing,
        installment,
      ]);
    });

    return Array.from(groupedLoans.entries()).map(
      ([loanId, loanInstallments]) => {
        const sortedInstallments = [...loanInstallments].sort(
          (a, b) =>
            a.installment_number - b.installment_number
        );

        const paid = sortedInstallments.filter(
          (item) => item.status.toLowerCase() === "paid"
        );

        const pending = sortedInstallments.filter(
          (item) => item.status.toLowerCase() !== "paid"
        );

        const totalAmount = sortedInstallments.reduce(
          (sum, item) => sum + Number(item.amount),
          0
        );

        const outstanding = pending.reduce(
          (sum, item) => sum + Number(item.amount),
          0
        );

        const firstPending = pending[0];

        return {
          id: loanId,
          customer: sortedInstallments[0].customer_name,
          emi: Number(sortedInstallments[0].amount),
          totalAmount,
          totalInstallments: sortedInstallments.length,
          paidInstallments: paid.length,
          pendingInstallments: pending.length,
          outstanding,
          dueDate: firstPending?.due_date || null,
          installments: sortedInstallments,
        };
      }
    );
  }, [installments]);

  // Summary calculations
  const totalCollected = installments
    .filter((item) => item.status.toLowerCase() === "paid")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const paidCount = installments.filter(
    (item) => item.status.toLowerCase() === "paid"
  ).length;

  const pendingCount = installments.filter(
    (item) => item.status.toLowerCase() !== "paid"
  ).length;

  const outstandingBalance = installments
    .filter((item) => item.status.toLowerCase() !== "paid")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  // Search loans
  const filteredLoans = loans.filter((loan) => {
    const searchValue = search.toLowerCase();

    return (
      loan.customer.toLowerCase().includes(searchValue) ||
      String(loan.id).includes(searchValue)
    );
  });

  // Search and filter payment history
  const filteredPayments = installments.filter((payment) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      payment.customer_name.toLowerCase().includes(searchValue) ||
      String(payment.loan_id).includes(searchValue) ||
      String(payment.id).includes(searchValue);

    const status = payment.status.toLowerCase();

    const matchesTab =
      activeTab === "All" ||
      (activeTab === "Paid" && status === "paid") ||
      (activeTab === "Pending" && status !== "paid");

    return matchesSearch && matchesTab;
  });

  // Status styles
  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "bg-green-100 text-green-700";

      case "overdue":
        return "bg-red-100 text-red-700";

      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  // First pending installment of selected loan
  const firstPendingInstallment = selectedLoan?.installments.find(
    (item) => item.status.toLowerCase() === "pending"
  );

  // Pay EMI button (API will be connected later)
const handlePayEMI = async (installment: Installment) => {
  try {
    const paymentData = {
      id: installment.id,
      paymentDate: new Date().toISOString().split("T")[0],
    };

    const response = await payEmiInstallment(paymentData);

    console.log("EMI Payment Successful:", response);

    toast.success("Paid Successfully 🎉");

    await fetchRepayments();
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      toast.error(
        error.response?.data?.message || "Failed to pay EMI. Please try again."
      );
    } else {
      toast.error("Something went wrong. Please try again.");
    }

    console.error("Error paying EMI:", error);
  }
};
  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />

          <p className="text-slate-500 mt-4">
            Loading repayment schedules...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white border rounded-2xl p-8 text-center">
        <p className="text-red-600 font-semibold mb-4">
          {error}
        </p>

        <button
          onClick={fetchRepayments}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          EMI Payments
        </h1>

        <p className="text-slate-500 mt-1">
          Manage repayment schedules and track loan collections.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">

        <div className="bg-white p-5 rounded-2xl border shadow-sm">
          <IndianRupee className="text-green-600 mb-3" />

          <p className="text-sm text-slate-500">
            Total Collected
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {formatMoney(totalCollected)}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border shadow-sm">
          <CheckCircle className="text-blue-600 mb-3" />

          <p className="text-sm text-slate-500">
            Paid Installments
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {paidCount}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border shadow-sm">
          <Clock className="text-orange-600 mb-3" />

          <p className="text-sm text-slate-500">
            Pending Installments
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {pendingCount}
          </h2>
        </div>

        <div className="bg-white p-5 rounded-2xl border shadow-sm">
          <Wallet className="text-purple-600 mb-3" />

          <p className="text-sm text-slate-500">
            Outstanding Balance
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {formatMoney(outstandingBalance)}
          </h2>
        </div>

      </div>

      {/* Loan EMI Management */}
      <div className="bg-white rounded-2xl border shadow-sm p-5">

        <div className="flex flex-col sm:flex-row justify-between gap-3 mb-5">

          <div>
            <h2 className="font-bold text-lg">
              Loan EMI Management
            </h2>

            <p className="text-sm text-slate-500">
              View loan-wise installment and repayment details.
            </p>
          </div>

          <div className="relative max-w-sm">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer or loan..."
              className="w-full border rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

        </div>

        <div className="overflow-x-auto">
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
              {filteredLoans.map((loan) => {
                const completed = loan.pendingInstallments === 0;

                return (
                  <tr
                    key={loan.id}
                    className="border-b last:border-0"
                  >
                    <td className="py-4 font-semibold text-sm">
                      {loan.customer}
                    </td>

                    <td className="py-4 text-sm">
                      LN{String(loan.id).padStart(3, "0")}
                    </td>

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

                    <td className="py-4 text-sm">
                      {formatDate(loan.dueDate)}
                    </td>

                    <td className="py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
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
                        onClick={() => setSelectedLoan(loan)}
                        className="p-2 border rounded-lg text-slate-600 hover:bg-slate-100"
                        title="View loan schedule"
                      >
                        <Eye size={16} />
                      </button>
                    </td>

                  </tr>
                );
              })}

              {filteredLoans.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-8 text-center text-slate-400"
                  >
                    No loan records found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Payment History */}
      <div className="bg-white rounded-2xl border shadow-sm p-5">

        <div className="mb-5">
          <h2 className="font-bold text-lg">
            Payment History
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            All repayment installment records.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-5">

          {(["All", "Paid", "Pending"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {tab}
            </button>
          ))}

        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">

            <thead>
              <tr className="border-b text-sm text-slate-500">
                <th className="pb-4">Payment ID</th>
                <th className="pb-4">Customer</th>
                <th className="pb-4">Loan ID</th>
                <th className="pb-4">Installment</th>
                <th className="pb-4">Amount</th>
                <th className="pb-4">Due Date</th>
                <th className="pb-4">Paid Date</th>
                <th className="pb-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr
                  key={payment.id}
                  className="border-b last:border-0"
                >
                  <td className="py-4 text-sm">
                    PAY{String(payment.id).padStart(3, "0")}
                  </td>

                  <td className="py-4 text-sm font-semibold">
                    {payment.customer_name}
                  </td>

                  <td className="py-4 text-sm">
                    LN{String(payment.loan_id).padStart(3, "0")}
                  </td>

                  <td className="py-4 text-sm">
                    #{payment.installment_number}
                  </td>

                  <td className="py-4 text-sm font-semibold">
                    {formatMoney(Number(payment.amount))}
                  </td>

                  <td className="py-4 text-sm">
                    {formatDate(payment.due_date)}
                  </td>

                  <td className="py-4 text-sm">
                    {formatDate(payment.paid_at)}
                  </td>

                  <td className="py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                        payment.status
                      )}`}
                    >
                      {payment.status}
                    </span>
                  </td>

                </tr>
              ))}

              {filteredPayments.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="py-8 text-center text-slate-400"
                  >
                    No payment records found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Loan Details Modal */}
      {selectedLoan && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

          <div className="bg-white rounded-2xl p-6 w-full max-w-3xl shadow-xl max-h-[90vh] overflow-y-auto">

            {/* Modal Header */}
            <div className="flex justify-between items-center mb-5">

              <div>
                <h2 className="text-xl font-bold">
                  Loan Details
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  LN{String(selectedLoan.id).padStart(3, "0")}
                </p>
              </div>

              <button
                onClick={() => setSelectedLoan(null)}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <X size={20} />
              </button>

            </div>

            {/* Loan Information */}
            <div className="grid sm:grid-cols-2 gap-5 mb-6">

              <div>
                <p className="text-sm text-slate-500">
                  Customer
                </p>

                <p className="font-semibold">
                  {selectedLoan.customer}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Loan ID
                </p>

                <p className="font-semibold">
                  LN{String(selectedLoan.id).padStart(3, "0")}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Loan Amount
                </p>

                <p className="font-bold">
                  {formatMoney(selectedLoan.totalAmount)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  EMI Amount
                </p>

                <p className="font-bold">
                  {formatMoney(selectedLoan.emi)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Installments
                </p>

                <p className="font-semibold">
                  {selectedLoan.totalInstallments}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Paid Installments
                </p>

                <p className="font-semibold text-green-600">
                  {selectedLoan.paidInstallments}
                </p>
              </div>

            </div>

            {/* Outstanding */}
            <div className="bg-slate-50 p-4 rounded-xl mb-6">
              <p className="text-sm text-slate-500">
                Outstanding Balance
              </p>

              <p className="text-2xl font-bold mt-1">
                {formatMoney(selectedLoan.outstanding)}
              </p>
            </div>

            {/* Installment Schedule */}
            <h3 className="font-bold text-lg mb-4">
              Installment Schedule
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">

                <thead>
                  <tr className="border-b text-sm text-slate-500">
                    <th className="pb-3">Installment</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Due Date</th>
                    <th className="pb-3">Paid Date</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {selectedLoan.installments.map((item) => {

                    const isFirstPending =
                      item.id === firstPendingInstallment?.id;

                    return (
                      <tr
                        key={item.id}
                        className="border-b last:border-0"
                      >
                        <td className="py-3 text-sm font-semibold">
                          #{item.installment_number}
                        </td>

                        <td className="py-3 text-sm font-semibold">
                          {formatMoney(Number(item.amount))}
                        </td>

                        <td className="py-3 text-sm">
                          {formatDate(item.due_date)}
                        </td>

                        <td className="py-3 text-sm">
                          {formatDate(item.paid_at)}
                        </td>

                        <td className="py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusStyle(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="py-3">
                          {isFirstPending && (
                            <button
                              onClick={() => handlePayEMI(item)}
                              className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs font-semibold hover:bg-green-700 transition-colors whitespace-nowrap"
                            >
                              <span className="flex items-center gap-1">
                                <IndianRupee size={14} />
                                Pay EMI
                              </span>
                            </button>
                          )}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>

            {/* Modal Footer */}
            <button
              onClick={() => setSelectedLoan(null)}
              className="w-full border py-3 rounded-xl font-semibold mt-6 hover:bg-slate-50"
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default Payments;
