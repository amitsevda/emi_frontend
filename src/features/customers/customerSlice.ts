import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

import {
  addCustomer as addCustomerApi,
  getCustomers as getCustomersApi,
  getCustomerData as getCustomerDataApi,
  updateCustomerData as updateCustomerDataApi,
} from "../../services/api";

export interface CustomerLoan {
  id: number;
  principal_amount: string;
  flat_interest_rate: string;
  tenure_months: number;
  interest_amount: string;
  total_repayment: string;
  monthly_emi: string;
  status: string;
  disbursed_at: string | null;
  created_at: string;
  total_paid: string;
  outstanding_amount: string;
}

export interface CustomerLoanSummary {
  total_loans: number;
  total_principal: string;
  total_interest: string;
  total_repayment: string;
}

interface Customer {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  monthly_income: number;
  employment_type: string;
  loans?: CustomerLoan[];
  loan_summary?: CustomerLoanSummary;
}

interface CustomerPagination {
  totalRecords: number;
  currentPage: number;
  limit: number;
  totalPages: number;
}

interface FetchCustomersResult {
  customers: Customer[];
  pagination: CustomerPagination;
}

interface FetchCustomersParams {
  page: number;
  limit: number;
  search: string;
}

interface CustomerState {
  customers: Customer[];
  pagination: CustomerPagination;
  selectedCustomer: Customer | null;
  loading: boolean;
  detailsLoading: boolean;
  adding: boolean;
  error: string | null;
  fetchRequestId?: string;
}

interface UpdateCustomerPayload {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  monthly_income: number;
  employment_type: string;
}

const initialState: CustomerState = {
  customers: [],
  pagination: {
    totalRecords: 0,
    currentPage: 1,
    limit: 10,
    totalPages: 1,
  },
  selectedCustomer: null,
  loading: false,
  detailsLoading: false,
  adding: false,
  error: null,
};

// GET CUSTOMERS
export const fetchCustomers = createAsyncThunk(
  "customers/fetchCustomers",
  async (
    params: FetchCustomersParams | void,
    { rejectWithValue },
  ): Promise<FetchCustomersResult | ReturnType<typeof rejectWithValue>> => {
    try {
      const response = params
        ? await getCustomersApi(params.page, params.limit, params.search)
        : await getCustomersApi();
      const payload = response.data || response;
      const customers = Array.isArray(payload)
        ? payload
        : payload.customers;
      const pagination = payload.pagination || response.pagination;

      if (
        !Array.isArray(customers) ||
        typeof pagination?.totalRecords !== "number" ||
        typeof pagination.currentPage !== "number" ||
        typeof pagination.limit !== "number" ||
        typeof pagination.totalPages !== "number"
      ) {
        throw new Error("Invalid customers response.");
      }

      return {
        customers,
        pagination: {
          ...pagination,
          totalPages: Math.max(1, pagination.totalPages),
        },
      };
    } catch (error: unknown) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message || "Failed to fetch customers"
        : error instanceof Error
          ? error.message
          : "Failed to fetch customers";

      return rejectWithValue(
        message,
      );
    }
  },
);

// GET CUSTOMER BY ID
export const fetchCustomerById = createAsyncThunk(
  "customers/fetchCustomerById",
  async (id: number, { rejectWithValue }) => {
    try {
      const response = await getCustomerDataApi(id);
      const data = response.data || response;

      if (data.customer) {
        return {
          ...data.customer,
          loans: data.loans || [],
          loan_summary: data.loan_summary,
        };
      }

      return data.customer || data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch customer details",
      );
    }
  },
);

// ADD CUSTOMER
export const addCustomer = createAsyncThunk(
  "customers/addCustomer",
  async (data: Omit<Customer, "id">, { rejectWithValue }) => {
    try {
      const response = await addCustomerApi(data);
      return response.data || response.customer || response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to add customer",
      );
    }
  },
);

export const updateCustomerById = createAsyncThunk(
  "customers/updateCustomerById",
  async (data: UpdateCustomerPayload, { rejectWithValue }) => {
    try {
      const response = await updateCustomerDataApi(data);

      return response.data || response.customer || response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update customer",
      );
    }
  },
);

const customerSlice = createSlice({
  name: "customers",
  initialState,

  reducers: {
    clearSelectedCustomer: (state) => {
      state.selectedCustomer = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // UPDATE CUSTOMER
      .addCase(updateCustomerById.pending, (state) => {
        state.adding = true;
        state.error = null;
      })

      .addCase(updateCustomerById.fulfilled, (state, action) => {
        state.adding = false;

        const updatedCustomer = action.payload;

        const index = state.customers.findIndex(
          (customer) => customer.id === updatedCustomer.id,
        );

        if (index !== -1) {
          state.customers[index] = updatedCustomer;
        }

        if (state.selectedCustomer?.id === updatedCustomer.id) {
          state.selectedCustomer = {
            ...state.selectedCustomer,
            ...updatedCustomer,
          };
        }
      })

      .addCase(updateCustomerById.rejected, (state, action) => {
        state.adding = false;
        state.error = action.payload as string;
      })
      // FETCH CUSTOMERS
      .addCase(fetchCustomers.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.fetchRequestId = action.meta.requestId;
      })

      .addCase(fetchCustomers.fulfilled, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.customers = action.payload.customers;
        state.pagination = action.payload.pagination;
        state.fetchRequestId = undefined;
      })

      .addCase(fetchCustomers.rejected, (state, action) => {
        if (state.fetchRequestId !== action.meta.requestId) return;

        state.loading = false;
        state.error = action.payload as string;
        state.fetchRequestId = undefined;
      })

      // FETCH CUSTOMER BY ID
      .addCase(fetchCustomerById.pending, (state) => {
        state.detailsLoading = true;
        state.selectedCustomer = null;
        state.error = null;
      })

      .addCase(fetchCustomerById.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedCustomer = action.payload;
      })

      .addCase(fetchCustomerById.rejected, (state, action) => {
        state.detailsLoading = false;
        state.error = action.payload as string;
      })

      // ADD CUSTOMER
      .addCase(addCustomer.pending, (state) => {
        state.adding = true;
        state.error = null;
      })

      .addCase(addCustomer.fulfilled, (state, action) => {
        state.adding = false;
        state.customers.unshift(action.payload);
      })

      .addCase(addCustomer.rejected, (state, action) => {
        state.adding = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearSelectedCustomer } = customerSlice.actions;

export default customerSlice.reducer;
