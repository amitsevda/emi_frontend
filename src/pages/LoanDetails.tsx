import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import axios from "axios";

import {
  ArrowLeft,
  CalendarDays,
  IndianRupee,
  User,
  Mail,
  Phone,
  CheckCircle,
  XCircle,
  Wallet,
  X,
  Clock,
  AlertCircle,
} from "lucide-react";

import {
  getLoanById,
  updateLoanStatus as updateLoanStatusApi,
  closeLoan,
} from "../services/api";

import type { AppDispatch } from "../app/store";
import { updateLoanStatus } from "../features/loans/loanSlice";
import { toast } from "react-toastify";

interface Installment {
  id: number;
  installment_number: number;
  due_date: string;
  amount: string;
  principal_amount: string;
  interest_amount: string;
  status: string;
}

interface Loan {
  id: number;
  customer_id: number;
  principal_amount: string;
  flat_interest_rate: string;
  tenure_months: number;
  interest_amount: string;
  total_repayment: string;
  monthly_emi: string;
  status: string;
  disbursed_at: string | null;
  created_at: string;
  updated_at: string;
  full_name: string;
  email: string;
  phone: string;
}

interface LoanDetailsResponse {
  message: string;
  loan: Loan;
  installments: Installment[];
}

type LoanAction = "approve" | "reject" | "disburse" | "close";

type ConfirmStatus = "rejected" | "disbursed" | "closed";

interface ConfirmAction {
  loanId: number;
  action: LoanAction;
  status: ConfirmStatus;
}

const LoanDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [loan, setLoan] = useState<Loan | null>(null);
  const [installments, setInstallments] = useState<Installment[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] =
    useState<LoanAction | null>(null);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] =
    useState<ConfirmAction | null>(null);

  // Fetch loan details
  const fetchLoanDetails = async () => {
    try {
      setLoading(true);
      setError("");

      if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
        setError("Invalid loan ID");
        return;
      }

      const response: LoanDetailsResponse = await getLoanById(Number(id));

      setLoan(response.loan);
      setInstallments(response.installments || []);
    } catch (error) {
      console.error("Error fetching loan details:", error);
      setError("Failed to fetch loan details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoanDetails();
  }, [id]);

  // Format currency
  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  // Format date
  const formatDate = (date: string | null) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Status badge styling
  const getStatusStyle = (status: string) => {
    switch (status?.toLowerCase()) {
      case "approved":
        return "bg-green-100 text-green-700";

      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      case "disbursed":
        return "bg-blue-100 text-blue-700";

      case "closed":
        return "bg-gray-100 text-gray-700";

      case "paid":
        return "bg-green-100 text-green-700";

      case "overdue":
        return "bg-red-100 text-red-700";

      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Update loan status
  const handleStatusUpdate = async (
    loanId: number,
    action: LoanAction,
    newStatus: "approved" | "rejected" | "disbursed" | "closed"
  ) => {
    try {
      setActionLoading(action);

      // Close loan uses a separate PUT API
      if (action === "close") {
        await closeLoan(loanId);
        setLoan((currentLoan) =>
          currentLoan ? { ...currentLoan, status: newStatus } : currentLoan
        );
      } else {
        // Approve, reject and disburse use PATCH APIs
        const data = await updateLoanStatusApi(loanId, action);
        if (!data || !data.status) {
          throw new Error(data?.message || "Failed to update loan status");
        } else {
          // Refresh loan details after status update
          await fetchLoanDetails();
        }
      }

      // Update Redux
      dispatch(
        updateLoanStatus({
          id: loanId,
          status: newStatus,
        })
      );

      toast.success(`Loan ${newStatus} successfully`);

      return true;
    } catch (error: unknown) {
      console.error(`Error performing ${action}:`, error);

      // Correctly handle Axios errors
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Something went wrong!";

        toast.error(message);
      } else {
        toast.error("Something went wrong!");
      }

      return false;
    } finally {
      setActionLoading(null);
    }
  };

  // Approve loan directly
  const handleApprove = async () => {
    if (!loan) return;

    await handleStatusUpdate(loan.id, "approve", "approved");
  };

  // Open confirmation modal
  const handleConfirmModal = (
    loanId: number,
    action: LoanAction,
    status: ConfirmStatus
  ) => {
    setConfirmAction({
      loanId,
      action,
      status,
    });

    setShowConfirmModal(true);
  };

  // Confirm reject / disburse / close action
  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    const success = await handleStatusUpdate(
      confirmAction.loanId,
      confirmAction.action,
      confirmAction.status
    );

    if (success) {
      setShowConfirmModal(false);
      setConfirmAction(null);
    }
  };

  // Cancel confirmation modal
  const handleCancelAction = () => {
    if (actionLoading !== null) return;

    setShowConfirmModal(false);
    setConfirmAction(null);
  };

  // Confirmation modal content
  const getConfirmContent = () => {
    if (!confirmAction) return null;

    switch (confirmAction.action) {
      case "reject":
        return {
          title: "Reject Loan?",
          description:
            "Are you sure you want to reject this loan? This action cannot be undone.",
          buttonText: "Reject Loan",
          icon: XCircle,
          iconStyle: "bg-red-100 text-red-600",
          buttonStyle: "bg-red-600 hover:bg-red-700",
        };

      case "disburse":
        return {
          title: "Disburse Loan?",
          description:
            "Are you sure you want to disburse this loan? Please verify the loan details before proceeding.",
          buttonText: "Disburse Loan",
          icon: Wallet,
          iconStyle: "bg-blue-100 text-blue-600",
          buttonStyle: "bg-blue-600 hover:bg-blue-700",
        };

      case "close":
        return {
          title: "Close Loan?",
          description:
            "Are you sure you want to close this loan? This action cannot be undone.",
          buttonText: "Close Loan",
          icon: CheckCircle,
          iconStyle: "bg-gray-100 text-gray-600",
          buttonStyle: "bg-gray-700 hover:bg-gray-800",
        };

      default:
        return null;
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent"></div>
      </div>
    );
  }

  // Error screen
  if (error || !loan) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center">
        <AlertCircle size={45} className="mb-3 text-red-500" />

        <h2 className="text-xl font-semibold text-gray-800">
          {error || "Loan not found"}
        </h2>

        <button
          onClick={() => navigate(-1)}
          className="mt-5 flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-white hover:bg-green-700"
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>
    );
  }

  const confirmContent = getConfirmContent();
  const ConfirmIcon = confirmContent?.icon;

  return (
    <div className="space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="mb-3 flex items-center gap-2 text-sm text-gray-500 transition hover:text-green-600"
          >
            <ArrowLeft size={18} />
            Back
          </button>

          <h1 className="text-2xl font-bold text-gray-800">
            Loan Details
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Loan ID: #{loan.id}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
              loan.status
            )}`}
          >
            {loan.status}
          </span>

          {/* Pending Actions */}
          {loan.status === "pending" && (
            <>
              <button
                onClick={handleApprove}
                disabled={actionLoading !== null}
                className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle size={17} />
                {actionLoading === "approve" ? "Approving..." : "Approve"}
              </button>

              <button
                onClick={() =>
                  handleConfirmModal(loan.id, "reject", "rejected")
                }
                disabled={actionLoading !== null}
                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <XCircle size={17} />
                Reject
              </button>
            </>
          )}

          {/* Approved Actions */}
          {loan.status === "approved" && (
            <button
              onClick={() =>
                handleConfirmModal(loan.id, "disburse", "disbursed")
              }
              disabled={actionLoading !== null}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Wallet size={17} />
              Disburse Loan
            </button>
          )}

          {/* Disbursed Actions */}
          {loan.status === "disbursed" && (
            <button
              onClick={() =>
                handleConfirmModal(loan.id, "close", "closed")
              }
              disabled={actionLoading !== null}
              className="flex items-center gap-2 rounded-lg bg-gray-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle size={17} />
              Close Loan
            </button>
          )}

          {loan.status === "closed" && (
            <span className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-600">
              <CheckCircle size={17} />
              Loan Closed
            </span>
          )}

          {loan.status === "rejected" && (
            <span className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600">
              <XCircle size={17} />
              Loan Rejected
            </span>
          )}
        </div>
      </div>

      {/* Loan Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Principal Amount</p>
            <div className="rounded-lg bg-green-50 p-2 text-green-600">
              <IndianRupee size={20} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {formatCurrency(loan.principal_amount)}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Interest Amount</p>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <IndianRupee size={20} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {formatCurrency(loan.interest_amount)}
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Loan Tenure</p>
            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
              <CalendarDays size={20} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {loan.tenure_months} Months
          </h2>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">Monthly EMI</p>
            <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
              <Wallet size={20} />
            </div>
          </div>

          <h2 className="mt-3 text-2xl font-bold text-gray-800">
            {formatCurrency(loan.monthly_emi)}
          </h2>
        </div>
      </div>

      {/* Customer Details */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <User className="text-green-600" size={21} />
          <h2 className="text-lg font-semibold text-gray-800">
            Customer Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div>
            <p className="mb-2 text-sm text-gray-500">Full Name</p>
            <div className="flex items-center gap-2 font-medium text-gray-800">
              <User size={17} className="text-gray-400" />
              {loan.full_name}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm text-gray-500">Email Address</p>
            <div className="flex items-center gap-2 break-all font-medium text-gray-800">
              <Mail size={17} className="text-gray-400" />
              {loan.email}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm text-gray-500">Phone Number</p>
            <div className="flex items-center gap-2 font-medium text-gray-800">
              <Phone size={17} className="text-gray-400" />
              {loan.phone}
            </div>
          </div>
        </div>
      </div>

      {/* Loan Information */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <Wallet className="text-green-600" size={21} />
          <h2 className="text-lg font-semibold text-gray-800">
            Loan Information
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="mb-1 text-sm text-gray-500">Customer ID</p>
            <p className="font-semibold text-gray-800">
              #{loan.customer_id}
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-gray-500">
              Flat Interest Rate
            </p>
            <p className="font-semibold text-gray-800">
              {loan.flat_interest_rate}%
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-gray-500">Total Repayment</p>
            <p className="font-semibold text-gray-800">
              {formatCurrency(loan.total_repayment)}
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-gray-500">Disbursed At</p>
            <p className="font-semibold text-gray-800">
              {formatDate(loan.disbursed_at)}
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-gray-500">Created At</p>
            <p className="font-semibold text-gray-800">
              {formatDate(loan.created_at)}
            </p>
          </div>

          <div>
            <p className="mb-1 text-sm text-gray-500">Last Updated</p>
            <p className="font-semibold text-gray-800">
              {formatDate(loan.updated_at)}
            </p>
          </div>
        </div>
      </div>

      {/* Installment Schedule */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 p-5">
          <CalendarDays className="text-green-600" size={21} />
          <h2 className="text-lg font-semibold text-gray-800">
            Installment Schedule
          </h2>
        </div>

        {installments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    Installment #
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    Due Date
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    Principal
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    Interest
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    Installment Amount
                  </th>
                  <th className="whitespace-nowrap px-5 py-4 font-medium">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {installments.map((installment) => (
                  <tr
                    key={installment.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                      #{installment.installment_number}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatDate(installment.due_date)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                      {formatCurrency(installment.principal_amount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatCurrency(installment.interest_amount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-800">
                      {formatCurrency(installment.amount)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          installment.status
                        )}`}
                      >
                        {installment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
            <div className="mb-3 rounded-full bg-gray-100 p-4">
              <CalendarDays size={28} className="text-gray-400" />
            </div>

            <h3 className="font-semibold text-gray-700">
              No Installments Found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Installment schedule is not available for this loan.
            </p>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && confirmContent && (
        <div
          onClick={handleCancelAction}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between">
              <div
                className={`rounded-xl p-3 ${confirmContent.iconStyle}`}
              >
                {ConfirmIcon && <ConfirmIcon size={25} />}
              </div>

              <button
                onClick={handleCancelAction}
                disabled={actionLoading !== null}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              {confirmContent.title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              {confirmContent.description}
            </p>

            <div className="mt-7 flex justify-end gap-3">
              <button
                onClick={handleCancelAction}
                disabled={actionLoading !== null}
                className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmAction}
                disabled={actionLoading !== null}
                className={`rounded-lg px-5 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${confirmContent.buttonStyle}`}
              >
                {actionLoading
                  ? "Processing..."
                  : confirmContent.buttonText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanDetails;