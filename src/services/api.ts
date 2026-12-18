import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper function to get the Authorization header with the token from localStorage
const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
});

// Admin Login API

export const adminLoginApi = async (data: any) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export interface ChangeAdminPasswordData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export const changeAdminPassword = async (
  data: ChangeAdminPasswordData
) => {
  const response = await api.put("/auth/change-password", data, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export interface AddAdminMemberData {
  email: string;
  password: string;
}

export const addAdminMember = async (data: AddAdminMemberData) => {
  const response = await api.post("/auth/add-member", data, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export interface AdminMember {
  id: number;
  email: string;
}

export const getAdminMembers = async () => {
  const response = await api.get("/auth/members", {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export const deleteAdminMember = async (id: number) => {
  const response = await api.delete(`/auth/delete-member/${id}`, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

//Customers API
export const addCustomer = async (data: any) => {
  const response = await api.post("/customers", data, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export const getCustomers = async (
  page?: number,
  limit?: number,
  search = ""
) => {
  const response = await api.get("/customers", {
    ...(page !== undefined && limit !== undefined
      ? {
          params: {
            page,
            limit,
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        }
      : {}),
    headers: getAuthHeaders(),
  });

  return response.data;
};

export const getCustomerData = async (id: number) => {
  const response = await api.get(`/customers/${id}`, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export const updateCustomerData = async (data: any) => {
  const response = await api.put(`/customers/${data.id}`, data, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

//Loans API

export const createLoan = async (data:any) =>{
  const response = await api.post('/loans',data,{
    headers: getAuthHeaders(),
  })

  return response.data;
}

export const getAllLoans = async (
  page?: number,
  limit?: number,
  status?: string,
  search = ""
) => {
  const response = await api.get("/loans", {
    ...(page !== undefined && limit !== undefined
      ? {
          params: {
            page,
            limit,
            ...(status && status !== "ALL" ? { status } : {}),
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        }
      : {}),
    headers: getAuthHeaders(),
  });
  return response.data;
}

export const getLoanById = async (id: number) => {
  const response = await api.get(`/loans/${id}`, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export const updateLoanStatus = async (
  id: number,
  action: "approve" | "reject" | "disburse" | "close"
) => {
  const response = await api.patch(
    `/loans/${action}`,
    { loanId: id },
    {
      headers: getAuthHeaders(),
    }
  );

  return response.data;
};

export const closeLoan = async(id:number) =>{
  const response = await api.put(`/loans/close/${id}`,{},{
    headers: getAuthHeaders(),
  })
  return response.data;
}

//Repayments API
export const getAllRePayments = async (
  page?: number,
  limit?: number,
  status?: string,
  search = ""
) => {
  const response = await api.get("/repayments/all-schedules", {
    ...(page !== undefined && limit !== undefined
      ? {
          params: {
            page,
            limit,
            ...(status ? { status } : {}),
            ...(search.trim() ? { search: search.trim() } : {}),
          },
        }
      : {}),
    headers: getAuthHeaders(),
  });
  return response.data;
}

export const getRepaymentHistory = async (
  page: number,
  limit: number,
  status: "ALL" | "PAID" | "PENDING",
  search = ""
) => {
  const response = await api.get("/repayments/history", {
    params: {
      page,
      limit: Math.min(limit, 20),
      status,
      ...(search.trim() ? { search: search.trim() } : {}),
    },
    headers: getAuthHeaders(),
  });
  return response.data;
};

export const payEmiInstallment = async(data:any) =>{
  const response = await api.post(`repayments/pay/${data.id}`,data,{
    headers: getAuthHeaders(),
  })
  return response.data;
}

//dashboard data API
export const getDashboardData = async() =>{
  const response = await api.get("/dashboard",{
    headers: getAuthHeaders(),
  })
  return response.data;
}

export default api;
