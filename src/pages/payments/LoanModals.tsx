import type { FC } from "react";
import { IndianRupee, X } from "lucide-react";
import type { Installment, Loan } from "./types";
import { formatDate, formatMoney, getStatusStyle } from "./utils";

interface LoanDetailsModalProps {
  loan: Loan;
  loanStatuses: Record<number, string>;
  loanStatusesLoaded: boolean;
  closingLoanId: number | null;
  onClose: () => void;
  onCloseLoan: (loanId: number) => void;
  onPayInstallment: (installment: Installment) => void;
}

export const LoanDetailsModal: FC<LoanDetailsModalProps> = ({
  loan,
  loanStatuses,
  loanStatusesLoaded,
  closingLoanId,
  onClose,
  onCloseLoan,
  onPayInstallment,
}) => {
  const firstPendingInstallment = loan.installments.find(
    (item) => item.status.toLowerCase() !== "paid"
  );

  return (
    <div className="fixed inset-0 z-50 flex h-lvh items-start justify-center overflow-y-auto overscroll-contain bg-black/40 p-4">
      <div className="my-0 max-h-[calc(100vh-2rem)] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold">Loan Details</h2>
            <p className="mt-1 text-sm text-slate-500">{loan.id}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-100"
            aria-label="Close loan details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-6 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-slate-500">Customer</p>
            <p className="font-semibold">{loan.customer}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Loan ID</p>
            <p className="font-semibold">{loan.id}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Loan Amount</p>
            <p className="font-bold">{formatMoney(loan.totalAmount)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">EMI Amount</p>
            <p className="font-bold">{formatMoney(loan.emi)}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Installments</p>
            <p className="font-semibold">{loan.totalInstallments}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Paid Installments</p>
            <p className="font-semibold text-green-600">{loan.paidInstallments}</p>
          </div>
        </div>

        <div className="mb-6 rounded-xl bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Outstanding Balance</p>
          <p className="mt-1 text-2xl font-bold">
            {formatMoney(loan.outstanding)}
          </p>
        </div>

        <h3 className="mb-4 text-lg font-bold">Installment Schedule</h3>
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
              {loan.installments.map((item) => {
                const isFirstPending = item.id === firstPendingInstallment?.id;

                return (
                  <tr key={item.id} className="border-b last:border-0">
                    <td className="py-3 text-sm font-semibold">
                      #{item.installment_number}
                    </td>
                    <td className="py-3 text-sm font-semibold">
                      {formatMoney(Number(item.amount))}
                    </td>
                    <td className="py-3 text-sm">{formatDate(item.due_date)}</td>
                    <td className="py-3 text-sm">{formatDate(item.paid_at)}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3">
                      {isFirstPending && (
                        <button
                          onClick={() => onPayInstallment(item)}
                          className="cursor-pointer whitespace-nowrap rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-green-700"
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

        <div className="mt-6 flex gap-3">
          {loan.installments.length > 0 &&
            loan.pendingInstallments === 0 &&
            loanStatusesLoaded &&
            loanStatuses[loan.id] !== undefined &&
            loanStatuses[loan.id]?.toLowerCase() !== "closed" && (
              <button
                onClick={() => onCloseLoan(loan.id)}
                disabled={closingLoanId === loan.id}
                className="flex-1 cursor-pointer rounded-xl bg-slate-700 py-3 font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {closingLoanId === loan.id ? "Closing..." : "Close Loan"}
              </button>
            )}
          <button
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl border py-3 font-semibold hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

interface PaymentConfirmationModalProps {
  installment: Installment;
  payingInstallmentId: number | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export const PaymentConfirmationModal: FC<PaymentConfirmationModalProps> = ({
  installment,
  payingInstallmentId,
  onCancel,
  onConfirm,
}) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center overscroll-contain bg-black/50 p-4">
    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
      <h2 className="text-lg font-bold text-slate-800">Confirm EMI Payment</h2>
      <p className="mt-2 text-sm text-slate-600">
        Pay installment #{installment.installment_number} of{" "}
        {formatMoney(Number(installment.amount))}?
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          onClick={onCancel}
          disabled={payingInstallmentId !== null}
          className="cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={payingInstallmentId !== null}
          className="cursor-pointer rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {payingInstallmentId === installment.id
            ? "Processing..."
            : "Confirm Payment"}
        </button>
      </div>
    </div>
  </div>
);
