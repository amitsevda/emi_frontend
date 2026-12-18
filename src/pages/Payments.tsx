import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { closeLoan, getAllLoans, getAllRePayments, payEmiInstallment } from "../services/api";
import { toast } from "react-toastify";
import axios from "axios";
import LoanManagement from "./payments/LoanManagement";
import {
  LoanDetailsModal,
  PaymentConfirmationModal,
} from "./payments/LoanModals";
import PaymentHistory from "./payments/PaymentHistory";
import PaymentSummary from "./payments/PaymentSummary";
import type {
  Installment,
  Loan,
  PaymentHistoryTab,
  RepaymentScheduleLoan,
  RepaymentSchedulesResponse,
} from "./payments/types";
import { usePaymentHistory } from "./payments/usePaymentHistory";

const mapRepaymentLoan = (record: RepaymentScheduleLoan): Loan => {
  if (!Array.isArray(record.installments)) {
    throw new Error(`Missing installment data for loan ${record.loan_id}.`);
  }

  const installments = record.installments
    .map((item) => ({
      id: item.installment_id,
      loan_id: record.loan_id,
      customer_id: record.customer_id,
      customer_name: record.customer_name,
      email: record.email,
      phone: record.phone,
      installment_number: item.installment_number,
      due_date: item.due_date,
      amount: String(item.amount),
      status: item.status,
      paid_at: item.paid_at,
      created_at: item.created_at,
    }))
    .sort(
      (first, second) =>
        first.installment_number - second.installment_number
    );
  const paidInstallments = installments.filter(
    (item) => item.status.toLowerCase() === "paid"
  );
  const pendingInstallments = installments.filter(
    (item) => item.status.toLowerCase() !== "paid"
  );

  return {
    id: record.loan_id,
    customer: record.customer_name,
    emi: Number(record.monthly_emi),
    totalAmount: Number(record.total_repayment),
    totalInstallments: record.total_installments,
    paidInstallments: paidInstallments.length,
    pendingInstallments: pendingInstallments.length,
    outstanding: pendingInstallments.reduce(
      (total, item) => total + Number(item.amount),
      0
    ),
    dueDate: pendingInstallments[0]?.due_date ?? null,
    installments,
  };
};

const loadRepaymentSchedules = async (): Promise<Installment[]> => {
  const pageSize = 50;
  const firstPage: RepaymentSchedulesResponse = await getAllRePayments(
    1,
    pageSize,
    "ACTIVE"
  );
  if (!Array.isArray(firstPage.loans)) {
    throw new Error("The repayment schedules response has no loans list.");
  }

  const allLoans = [...firstPage.loans];
  for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
    const response: RepaymentSchedulesResponse = await getAllRePayments(
      page,
      firstPage.pagination.limit,
      "ACTIVE"
    );
    if (!Array.isArray(response.loans)) {
      throw new Error("The repayment schedules response has no loans list.");
    }
    allLoans.push(...response.loans);
  }

  return allLoans.flatMap((loan) => mapRepaymentLoan(loan).installments);
};

const getErrorMessage = (requestError: unknown, fallback: string) =>
  axios.isAxiosError(requestError)
    ? requestError.response?.data?.message || fallback
    : fallback;

const Payments: React.FC = () => {
  const [installments, setInstallments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [loanSearch, setLoanSearch] = useState("");
  const [debouncedLoanSearch, setDebouncedLoanSearch] = useState("");
  const [managementLoans, setManagementLoans] = useState<Loan[]>([]);
  const [managementPage, setManagementPage] = useState(1);
  const [managementLimit, setManagementLimit] = useState(10);
  const [managementTotal, setManagementTotal] = useState(0);
  const [managementTotalPages, setManagementTotalPages] = useState(1);
  const [managementLoading, setManagementLoading] = useState(true);
  const [managementError, setManagementError] = useState("");
  const [managementRefresh, setManagementRefresh] = useState(0);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [closingLoanId, setClosingLoanId] = useState<number | null>(null);
  const [paymentToConfirm, setPaymentToConfirm] =
    useState<Installment | null>(null);
  const [payingInstallmentId, setPayingInstallmentId] =
    useState<number | null>(null);
  const [loanStatuses, setLoanStatuses] = useState<Record<number, string>>({});
  const [loanStatusesLoaded, setLoanStatusesLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<PaymentHistoryTab>("All");
  const [historyPage, setHistoryPage] = useState(1);
  const [historyLimit, setHistoryLimit] = useState(10);
  const [historySearch, setHistorySearch] = useState("");
  const [debouncedHistorySearch, setDebouncedHistorySearch] = useState("");
  const [historySearchPending, setHistorySearchPending] = useState(false);
  const [historyRefresh, setHistoryRefresh] = useState(0);
  const previousHistorySearch = useRef(historySearch);
  const debouncedHistorySearchRef = useRef(debouncedHistorySearch);
  const {
    payments: paymentHistory,
    loading: historyLoading,
    error: historyError,
    total: historyTotal,
    totalPages: historyTotalPages,
  } = usePaymentHistory({
    page: historyPage,
    limit: historyLimit,
    status: activeTab,
    search: debouncedHistorySearch,
    refreshKey: historyRefresh,
    onPageChange: setHistoryPage,
  });

  const isModalOpen = selectedLoan !== null || paymentToConfirm !== null;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedLoanSearch(loanSearch.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [loanSearch]);

  useEffect(() => {
    if (previousHistorySearch.current === historySearch) return;
    previousHistorySearch.current = historySearch;

    const timeout = window.setTimeout(() => {
      const nextSearch = historySearch.trim();
      if (nextSearch === debouncedHistorySearchRef.current) {
        setHistorySearchPending(false);
        return;
      }

      debouncedHistorySearchRef.current = nextSearch;
      setDebouncedHistorySearch(nextSearch);
      setHistoryPage(1);
      setHistorySearchPending(false);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [historySearch]);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchManagementSchedules = async () => {
      try {
        setManagementLoading(true);
        setManagementError("");

        const response: RepaymentSchedulesResponse = await getAllRePayments(
          managementPage,
          managementLimit,
          "ACTIVE",
          debouncedLoanSearch
        );
        const safeTotalPages = Math.max(1, response.pagination.totalPages);

        if (!isCurrentRequest) return;

        setManagementTotal(response.pagination.totalRecords);
        setManagementTotalPages(safeTotalPages);
        if (managementPage > safeTotalPages) {
          setManagementPage(safeTotalPages);
          return;
        }

        if (!Array.isArray(response.loans)) {
          throw new Error("The repayment schedules response has no loans list.");
        }
        setManagementLoans(response.loans.map(mapRepaymentLoan));
      } catch (requestError: unknown) {
        console.error("Error fetching paginated repayment schedules:", requestError);
        if (isCurrentRequest) {
          setManagementError(
            getErrorMessage(
              requestError,
              "Failed to fetch EMI management records."
            )
          );
        }
      } finally {
        if (isCurrentRequest) setManagementLoading(false);
      }
    };

    void fetchManagementSchedules();
    return () => {
      isCurrentRequest = false;
    };
  }, [
    debouncedLoanSearch,
    managementLimit,
    managementPage,
    managementRefresh,
  ]);

  useEffect(() => {
    if (!isModalOpen) return;

    const bodyOverflow = document.body.style.overflow;
    const documentOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = documentOverflow;
    };
  }, [isModalOpen]);

  const fetchRepayments = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
        setError("");
      }

      const updatedInstallments = await loadRepaymentSchedules();
      setInstallments(updatedInstallments);
      return updatedInstallments;
    } catch (requestError: unknown) {
      console.error("Error fetching repayment schedules:", requestError);

      if (showLoading) {
        setError(getErrorMessage(requestError, "Failed to fetch repayment schedules."));
      }
      return null;
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCurrentRequest = true;

    loadRepaymentSchedules()
      .then((updatedInstallments) => {
        if (isCurrentRequest) setInstallments(updatedInstallments);
      })
      .catch((requestError: unknown) => {
        console.error("Error fetching repayment schedules:", requestError);
        if (isCurrentRequest) {
          setError(
            getErrorMessage(
              requestError,
              "Failed to fetch repayment schedules."
            )
          );
        }
      })
      .finally(() => {
        if (isCurrentRequest) setLoading(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, []);

  useEffect(() => {
    const fetchLoanStatuses = async () => {
      try {
        const response = await getAllLoans();
        const statuses = (response.loans || []).reduce(
          (
            result: Record<number, string>,
            loan: { id: number; status: string }
          ) => {
            result[loan.id] = loan.status;
            return result;
          },
          {}
        );
        setLoanStatuses(statuses);
      } catch (requestError) {
        console.error("Error fetching loan statuses:", requestError);
        toast.error("Failed to fetch loan statuses.");
      } finally {
        setLoanStatusesLoaded(true);
      }
    };

    fetchLoanStatuses();
  }, []);

  const loans = managementLoans;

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

  const getPaymentCustomerName = (payment: Installment) =>
    payment.customer_name ||
    installments.find((item) => item.loan_id === payment.loan_id)
      ?.customer_name ||
    `Loan ${payment.loan_id}`;
  const handlePayEMI = async (installment: Installment) => {
    try {
      setPayingInstallmentId(installment.id);
      const paymentData = {
        id: installment.id,
        paymentDate: new Date().toISOString().split("T")[0],
      };

      await payEmiInstallment(paymentData);
      const updatedInstallments = await fetchRepayments(false);
      setManagementRefresh((current) => current + 1);
      setHistoryRefresh((current) => current + 1);
      if (!updatedInstallments) {
        toast.error("EMI was paid, but the schedule could not be refreshed.");
        return true;
      }

      const updatedLoanInstallments = updatedInstallments
        .filter((item) => item.loan_id === installment.loan_id)
        .sort(
          (first, second) =>
            first.installment_number - second.installment_number
        );

      setSelectedLoan((currentLoan) => {
        if (!currentLoan || currentLoan.id !== installment.loan_id) {
          return currentLoan;
        }

        const pendingInstallments = updatedLoanInstallments.filter(
          (item) => item.status.toLowerCase() !== "paid"
        );

        return {
          ...currentLoan,
          installments: updatedLoanInstallments,
          paidInstallments:
            updatedLoanInstallments.length - pendingInstallments.length,
          pendingInstallments: pendingInstallments.length,
          outstanding: pendingInstallments.reduce(
            (total, item) => total + Number(item.amount),
            0
          ),
          dueDate: pendingInstallments[0]?.due_date || null,
        };
      });

      toast.success("Paid Successfully 🎉");
      return true;
    } catch (requestError: unknown) {
      if (axios.isAxiosError(requestError)) {
        toast.error(
          requestError.response?.data?.message ||
            "Failed to pay EMI. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }

      console.error("Error paying EMI:", requestError);
      return false;
    } finally {
      setPayingInstallmentId(null);
    }
  };

  const handleConfirmPayment = async () => {
    if (!paymentToConfirm) return;

    const paymentSucceeded = await handlePayEMI(paymentToConfirm);
    if (paymentSucceeded) setPaymentToConfirm(null);
  };

  const handleCloseLoan = async (loanId: number) => {
    try {
      setClosingLoanId(loanId);
      await closeLoan(loanId);
      setLoanStatuses((currentStatuses) => ({
        ...currentStatuses,
        [loanId]: "closed",
      }));
      const updatedInstallments = await fetchRepayments(false);
      setManagementRefresh((current) => current + 1);
      if (!updatedInstallments) {
        toast.error("Loan closed, but repayment schedules could not be refreshed.");
        return;
      }
      toast.success("Loan closed successfully");
    } catch (requestError: unknown) {
      if (axios.isAxiosError(requestError)) {
        toast.error(
          requestError.response?.data?.message ||
            "Failed to close loan. Please try again."
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }

      console.error("Error closing loan:", requestError);
    } finally {
      setClosingLoanId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-4 text-slate-500">Loading repayment schedules...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border bg-white p-8 text-center">
        <p className="mb-4 font-semibold text-red-600">{error}</p>
        <button
          onClick={() => void fetchRepayments()}
          className="rounded-lg bg-blue-600 px-5 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-800">EMI Payments</h1>
        <p className="mt-1 text-slate-500">
          Manage repayment schedules and track loan collections.
        </p>
      </header>

      <PaymentSummary
        totalCollected={totalCollected}
        paidCount={paidCount}
        pendingCount={pendingCount}
        outstandingBalance={outstandingBalance}
      />

      <LoanManagement
        loans={loans}
        search={loanSearch}
        onSearchChange={(search) => {
          setLoanSearch(search);
          setManagementPage(1);
        }}
        total={managementTotal}
        page={managementPage}
        limit={managementLimit}
        totalPages={managementTotalPages}
        loading={managementLoading}
        error={managementError}
        onPageChange={setManagementPage}
        onLimitChange={(limit) => {
          setManagementLimit(limit);
          setManagementPage(1);
        }}
        onRetry={() => setManagementRefresh((current) => current + 1)}
        onSelectLoan={setSelectedLoan}
      />

      <PaymentHistory
        payments={paymentHistory}
        total={historyTotal}
        totalPages={historyTotalPages}
        page={historyPage}
        limit={historyLimit}
        status={activeTab}
        search={historySearch}
        loading={historyLoading || historySearchPending}
        searchLoading={historyLoading || historySearchPending}
        error={historyError}
        getCustomerName={getPaymentCustomerName}
        onSearchChange={(search) => {
          setHistorySearch(search);
          setHistorySearchPending(true);
        }}
        onPageChange={setHistoryPage}
        onLimitChange={(limit) => {
          setHistoryLimit(Math.min(limit, 20));
          setHistoryPage(1);
        }}
        onStatusChange={(status) => {
          setActiveTab(status);
          setHistoryPage(1);
        }}
        onRetry={() => setHistoryRefresh((current) => current + 1)}
      />

      {selectedLoan && (
        <LoanDetailsModal
          loan={selectedLoan}
          loanStatuses={loanStatuses}
          loanStatusesLoaded={loanStatusesLoaded}
          closingLoanId={closingLoanId}
          onClose={() => setSelectedLoan(null)}
          onCloseLoan={handleCloseLoan}
          onPayInstallment={setPaymentToConfirm}
        />
      )}

      {paymentToConfirm && (
        <PaymentConfirmationModal
          installment={paymentToConfirm}
          payingInstallmentId={payingInstallmentId}
          onCancel={() => setPaymentToConfirm(null)}
          onConfirm={() => void handleConfirmPayment()}
        />
      )}
    </div>
  );
};

export default Payments;
