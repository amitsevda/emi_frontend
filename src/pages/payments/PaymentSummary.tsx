import type { FC } from "react";
import {
  CheckCircle,
  Clock,
  IndianRupee,
  Wallet,
} from "lucide-react";
import { formatMoney } from "./utils";

interface PaymentSummaryProps {
  totalCollected: number;
  paidCount: number;
  pendingCount: number;
  outstandingBalance: number;
}

const PaymentSummary: FC<PaymentSummaryProps> = ({
  totalCollected,
  paidCount,
  pendingCount,
  outstandingBalance,
}) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <IndianRupee className="mb-3 text-green-600" />
      <p className="text-sm text-slate-500">Total Collected</p>
      <h2 className="mt-2 text-2xl font-bold">{formatMoney(totalCollected)}</h2>
    </div>
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <CheckCircle className="mb-3 text-blue-600" />
      <p className="text-sm text-slate-500">Paid Installments</p>
      <h2 className="mt-2 text-2xl font-bold">{paidCount}</h2>
    </div>
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <Clock className="mb-3 text-orange-600" />
      <p className="text-sm text-slate-500">Pending Installments</p>
      <h2 className="mt-2 text-2xl font-bold">{pendingCount}</h2>
    </div>
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <Wallet className="mb-3 text-purple-600" />
      <p className="text-sm text-slate-500">Outstanding Balance</p>
      <h2 className="mt-2 text-2xl font-bold">
        {formatMoney(outstandingBalance)}
      </h2>
    </div>
  </div>
);

export default PaymentSummary;
