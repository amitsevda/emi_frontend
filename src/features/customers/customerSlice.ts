import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import {
  addCustomer as addCustomerApi,
  getCustomers as getCustomersApi,
  getCustomerData as getCustomerDataApi,
  updateCustomerData as updateCustomerDataApi,
} from "../../services/api";

interface Customer {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  monthly_income: number;
  employment_type: string;
}

interface CustomerState {
  customers: Customer[];
  selectedCustomer: Customer | null;
  loading: boolean;
  detailsLoading: boolean;
  adding: boolean;
  error: string | null;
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
  selectedCustomer: null,
  loading: false,
  detailsLoading: false,
  adding: false,
  error: null,
};

// GET CUSTOMERS
export const fetchCustomers = createAsyncThunk(
  "customers/fetchCustomers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getCustomersApi();
      return response.data || response.customers || response;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch customers",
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

      return response.data || response.customer || response;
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
          state.selectedCustomer = updatedCustomer;
        }
      })

      .addCase(updateCustomerById.rejected, (state, action) => {
        state.adding = false;
        state.error = action.payload as string;
      })
      // FETCH CUSTOMERS
      .addCase(fetchCustomers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.loading = false;
        state.customers = action.payload;
      })

      .addCase(fetchCustomers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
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
