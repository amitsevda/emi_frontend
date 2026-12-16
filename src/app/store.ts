
import { configureStore } from "@reduxjs/toolkit";

import customerReducer from "../features/customers/customerSlice";
import loanReducer from "../features/loans/loanSlice";
import paymentReducer from "../features/payments/paymentSlice";

export const store = configureStore({
  reducer: {
    customers: customerReducer,
    loans: loanReducer,
    payments: paymentReducer,
  },
});

// Types for TypeScript
export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
