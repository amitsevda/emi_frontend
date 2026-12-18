import { useEffect, useState } from "react";
import axios from "axios";
import { getRepaymentHistory } from "../../services/api";
import type {
  Installment,
  PaymentHistoryResponse,
  PaymentHistoryTab,
} from "./types";

interface UsePaymentHistoryOptions {
  page: number;
  limit: number;
  status: PaymentHistoryTab;
  search: string;
  refreshKey: number;
  onPageChange: (page: number) => void;
}

export const usePaymentHistory = ({
  page,
  limit,
  status,
  search,
  refreshKey,
  onPageChange,
}: UsePaymentHistoryOptions) => {
  const [payments, setPayments] = useState<Installment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let isCurrentRequest = true;

    const fetchPaymentHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const apiStatus =
          status === "All" ? "ALL" : status === "Paid" ? "PAID" : "PENDING";
        const response: PaymentHistoryResponse = await getRepaymentHistory(
          page,
          Math.min(limit, 20),
          apiStatus,
          search
        );
        const records = response.payments.map((record) => {
          const transaction = record.payments[0];
          const rawStatus = String(record.payment_status ?? "PENDING").toLowerCase();
          const installmentStatus: Installment["status"] =
            rawStatus === "paid"
              ? "paid"
              : rawStatus === "overdue"
                ? "overdue"
                : "pending";

          return {
            id: transaction?.id ?? record.installment_id,
            loan_id: record.loan_id,
            customer_name: record.customer_name ?? "",
            installment_number: record.installment_number,
            amount: String(record.paid_amount ?? record.installment_amount),
            status: installmentStatus,
            paid_at: transaction?.payment_date ?? null,
            due_date: record.due_date,
            created_at: transaction?.payment_date ?? record.due_date,
          };
        });

        if (isCurrentRequest) {
          const safeTotalPages = Math.max(1, response.pagination.totalPages);
          if (page > safeTotalPages) {
            setTotalPages(safeTotalPages);
            onPageChange(safeTotalPages);
            return;
          }
          setPayments(records.slice(0, Math.min(limit, 20)));
          setTotal(response.pagination.totalRecords);
          setTotalPages(safeTotalPages);
        }
      } catch (requestError: unknown) {
        console.error("Error fetching payment history:", requestError);
        if (isCurrentRequest) {
          setPayments([]);
          setError(
            axios.isAxiosError(requestError)
              ? requestError.response?.data?.message ||
                  "Failed to fetch payment history."
              : requestError instanceof Error
                ? requestError.message
                : "Failed to fetch payment history."
          );
        }
      } finally {
        if (isCurrentRequest) setLoading(false);
      }
    };

    fetchPaymentHistory();
    return () => {
      isCurrentRequest = false;
    };
  }, [limit, onPageChange, page, refreshKey, search, status]);

  return { payments, loading, error, total, totalPages };
};
