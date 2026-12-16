
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface Loan {
  id: number;
  customerId: number;
  principalAmount: number;
  interestRate: number;
  tenureMonths: number;
  emiAmount: number;
  status: "pending" | "approved" | "rejected" | "disbursed" | "closed";

  // Additional API data
  interestAmount?: number;
  totalRepayment?: number;
  disbursedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
  fullName?: string;
  email?: string;
  phone?: string;
}

interface LoanState {
  loans: Loan[];
}

const initialState: LoanState = {
  loans: [],
};

const loanSlice = createSlice({
  name: "loans",
  initialState,

  reducers: {
    // Existing reducer
    addLoan: (state, action: PayloadAction<Loan>) => {
      state.loans.push(action.payload);
    },

    // New reducer: Store all API loans
    setLoans: (state, action: PayloadAction<Loan[]>) => {
      state.loans = action.payload;
    },

    // Existing reducer
    updateLoanStatus: (
      state,
      action: PayloadAction<{
        id: number;
        status: Loan["status"];
      }>
    ) => {
      const loan = state.loans.find(
        (item) => item.id === action.payload.id
      );

      if (loan) {
        loan.status = action.payload.status;
      }
    },
  },
});

export const { addLoan, setLoans, updateLoanStatus } = loanSlice.actions;

export default loanSlice.reducer;
