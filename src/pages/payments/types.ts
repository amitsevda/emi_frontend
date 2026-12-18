export interface Installment {
  id: number;
  loan_id: number;
  customer_id?: number;
  customer_name: string;
  email?: string;
  phone?: string;
  installment_number: number;
  due_date: string;
  amount: string;
  status: "paid" | "pending" | "overdue";
  paid_at: string | null;
  created_at: string;
}

export interface RepaymentScheduleEntry {
  installment_id: number;
  installment_number: number;
  due_date: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  paid_at: string | null;
  created_at: string;
}

export interface RepaymentScheduleLoan {
  loan_id: number;
  loan_status: string;
  principal_amount: string;
  monthly_emi: string;
  total_repayment: string;
  customer_id: number;
  customer_name: string;
  email: string;
  phone: string;
  total_installments: number;
  paid_installments: number;
  installments: RepaymentScheduleEntry[];
}

export interface RepaymentSchedulesResponse {
  pagination: {
    totalRecords: number;
    currentPage: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  loans: RepaymentScheduleLoan[];
}

export interface PaymentHistoryEntry {
  installment_id: number;
  loan_id: number;
  installment_number: number;
  installment_amount: string;
  due_date: string;
  customer_name?: string;
  paid_amount: string;
  payment_status: string;
  payments: {
    id: number;
    amount: number;
    payment_date: string;
    reference: string;
  }[];
}

export interface PaymentHistoryResponse {
  pagination: {
    totalRecords: number;
    totalPages: number;
  };
  payments: PaymentHistoryEntry[];
}

export interface Loan {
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

export type PaymentHistoryTab = "All" | "Paid" | "Pending";
