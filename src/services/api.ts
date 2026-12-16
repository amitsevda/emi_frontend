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

//Customers API
export const addCustomer = async (data: any) => {
  const response = await api.post("/customers", data, {
    headers: getAuthHeaders(),
  });

  return response.data;
};

export const getCustomers = async () => {
  const response = await api.get("/customers", {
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

export const getAllLoans = async()=>{
  const response  = await api.get("/loans",{
    headers: getAuthHeaders(),
  })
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
    `/loans/${id}/${action}`,
    {},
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
export const getAllRePayments = async() =>{
  const response =  await api.get("/repayments/all-schedules",{
    headers: getAuthHeaders(),
  });
  return response.data;
}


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
