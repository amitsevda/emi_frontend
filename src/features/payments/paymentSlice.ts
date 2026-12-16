
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface Payment {
  id: number;
  loanId: number;
  installmentId: number;
  amount: number;
  paymentDate: string;
}

interface PaymentState {
  payments: Payment[];
}

const initialState: PaymentState = {
  payments: [],
};

const paymentSlice = createSlice({
  name: "payments",
  initialState,

  reducers: {
    addPayment: (state, action: PayloadAction<Payment>) => {
      state.payments.push(action.payload);
    },
  },
});

export const { addPayment } = paymentSlice.actions;

export default paymentSlice.reducer;
