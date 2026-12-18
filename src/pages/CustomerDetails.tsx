import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  MapPin,
  BriefcaseBusiness,
  Wallet,
  Hash,
  Users,
  Loader2,
  Pencil,
  X,
  IndianRupee,
  Percent,
  CalendarDays,
  Plus,
  ChevronRight,
} from "lucide-react";

import {
  fetchCustomerById,
  clearSelectedCustomer,
  updateCustomerById,
} from "../features/customers/customerSlice";

import type { RootState, AppDispatch } from "../app/store";
import type { CustomerLoan } from "../features/customers/customerSlice";
import { createLoan } from "../services/api";
import { toast } from "react-toastify";

const formatCurrency = (amount: string | number) =>
  `₹${Number(amount).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getLoanStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case "disbursed":
      return "bg-green-50 text-green-700";
    case "approved":
      return "bg-blue-50 text-blue-700";
    case "pending":
      return "bg-amber-50 text-amber-700";
    case "rejected":
      return "bg-red-50 text-red-700";
    case "closed":
      return "bg-slate-100 text-slate-700";
    default:
      return "bg-slate-100 text-slate-700";
  }
};

const CustomerDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { selectedCustomer, detailsLoading, error, adding } = useSelector(
    (state: RootState) => state.customers,
  );

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    monthly_income: "",
    employment_type: "Salaried",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isLoanModalOpen, setIsLoanModalOpen] = useState(false);
  const [loanLoading, setLoanLoading] = useState(false);

  const [loanFormData, setLoanFormData] = useState({
    principal_amount: "",
    flat_interest_rate: "",
    tenure_months: "",
  });

  const handleLoanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    const isValidValue =
      name === "tenure_months"
        ? /^\d*$/.test(value)
        : /^\d*(\.\d{0,2})?$/.test(value);

    if (!isValidValue) return;

    setLoanFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateLoan = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer) return;

    const principalAmount = Number(loanFormData.principal_amount);
    const interestRate = Number(loanFormData.flat_interest_rate);
    const tenureMonths = Number(loanFormData.tenure_months);

    if (
      !Number.isFinite(principalAmount) ||
      !Number.isFinite(interestRate) ||
      !Number.isInteger(tenureMonths) ||
      principalAmount <= 0 ||
      interestRate < 0 ||
      tenureMonths <= 0
    ) {
      toast.error("Please enter valid loan details.");
      return;
    }

    const payload = {
      customer_id: selectedCustomer.id,
      principal_amount: principalAmount,
      flat_interest_rate: interestRate,
      tenure_months: tenureMonths,
    };

    try {
      setLoanLoading(true);

      const response = await createLoan(payload);

      toast.success(response.message || "Loan created successfully!");

      setLoanFormData({
        principal_amount: "",
        flat_interest_rate: "",
        tenure_months: "",
      });

      setIsLoanModalOpen(false);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to create loan",
      );
    } finally {
      setLoanLoading(false);
    }
  };

  // Fetch customer details
  useEffect(() => {
    if (id && Number.isInteger(Number(id)) && Number(id) > 0) {
      dispatch(fetchCustomerById(Number(id)));
    }

    return () => {
      dispatch(clearSelectedCustomer());
    };
  }, [id, dispatch]);

  // Open edit modal and populate form
  const handleEditClick = () => {
    if (!selectedCustomer) return;

    setFormData({
      full_name: selectedCustomer.full_name || "",
      email: selectedCustomer.email || "",
      phone: selectedCustomer.phone || "",
      address: selectedCustomer.address || "",
      monthly_income: String(selectedCustomer.monthly_income ?? ""),
      employment_type: selectedCustomer.employment_type || "Salaried",
    });
    setFormErrors({});

    setIsEditModalOpen(true);
  };

  const validateField = (name: string, value: string) => {
    const trimmedValue = value.trim();

    switch (name) {
      case "full_name":
        if (!trimmedValue) return "Full name is required.";
        if (trimmedValue.length < 2) {
          return "Full name must be at least 2 characters.";
        }
        return "";
      case "email":
        if (!trimmedValue) return "Email address is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
          return "Enter a valid email address.";
        }
        return "";
      case "phone":
        if (!trimmedValue) return "Phone number is required.";
        if (!/^[6-9]/.test(trimmedValue)) {
          return "Phone number must start from 6 to 9.";
        }
        if (!/^\d{10}$/.test(trimmedValue)) {
          return "Phone number must contain exactly 10 digits.";
        }
        return "";
      case "monthly_income":
        if (!trimmedValue) return "Monthly income is required.";
        if (!Number.isFinite(Number(trimmedValue)) || Number(trimmedValue) < 0) {
          return "Enter a valid non-negative amount.";
        }
        return "";
      case "address":
        return trimmedValue ? "" : "Address is required.";
      case "employment_type":
        return trimmedValue ? "" : "Select an employment type.";
      default:
        return "";
    }
  };

  // Handle input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setFormData((prev) => ({
      ...prev,
      [name]: nextValue,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: validateField(name, nextValue),
    }));
  };

  // Update customer
  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomer) return;

    const fullName = formData.full_name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();
    const address = formData.address.trim();
    const monthlyIncome = Number(formData.monthly_income);
    const errors = {
      full_name: validateField("full_name", formData.full_name),
      email: validateField("email", formData.email),
      phone: validateField("phone", formData.phone),
      monthly_income: validateField("monthly_income", formData.monthly_income),
      address: validateField("address", formData.address),
      employment_type: validateField("employment_type", formData.employment_type),
    };

    setFormErrors(errors);
    if (Object.values(errors).some(Boolean)) {
      return;
    }

    const payload = {
      id: selectedCustomer.id,
      full_name: fullName,
      email,
      phone,
      address,
      monthly_income: monthlyIncome,
      employment_type: formData.employment_type,
    };

    try {
      await dispatch(updateCustomerById(payload)).unwrap();

      toast.success("Customer updated successfully!");
      setIsEditModalOpen(false);
    } catch (error: any) {
      toast.error(error || "Failed to update customer");
    }
  };

  // Loading state
  if (detailsLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 animate-spin text-blue-600 mb-4" />

        <p className="text-sm font-medium text-slate-500">
          Loading customer details...
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-10 text-center">
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <UserRound className="w-7 h-7 text-red-500" />
        </div>

        <h2 className="text-xl font-bold text-slate-800">
          Something went wrong
        </h2>

        <p className="text-sm text-slate-500 mt-2">{error}</p>

        <button
          onClick={() => id && dispatch(fetchCustomerById(Number(id)))}
          className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Customer not found
  if (!selectedCustomer) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Users className="w-8 h-8 text-slate-400" />
        </div>

        <h2 className="text-xl font-bold text-slate-800">Customer Not Found</h2>

        <p className="text-sm text-slate-500 mt-2">
          We couldn't find the requested customer.
        </p>

        <button
          onClick={() => navigate(-1)}
          className="mt-5 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
        >
          Go Back
        </button>
      </div>
    );
  }

  const customer = selectedCustomer;
  const loans = customer.loans || [];

  const details = [
    { label: "Full Name", value: customer.full_name, icon: UserRound },
    { label: "Email Address", value: customer.email, icon: Mail },
    { label: "Phone Number", value: customer.phone, icon: Phone },
    { label: "Residential Address", value: customer.address, icon: MapPin },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition mb-3"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Customer Details
            </h1>

            <p className="text-slate-500 mt-1">
              View and manage customer information.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-xl text-sm font-semibold">
              <Hash size={16} />
              Customer #{customer.id}
            </span>

            {/* Create Loan Button */}
            <button
              onClick={() => setIsLoanModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition"
            >
              <Plus size={17} />
              Create Loan
            </button>

            {/* Edit Customer Button */}
            <button
              onClick={handleEditClick}
              className="inline-flex items-center cursor-pointer gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition"
            >
              <Pencil size={16} />
              Edit Customer
            </button>
          </div>
        </div>
      </div>

      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0">
            <UserRound className="w-10 h-10 text-blue-600" />
          </div>

          <div className="flex-1">
            <p className="text-sm text-slate-500 font-medium mb-1">
              Customer Profile
            </p>

            <h2 className="text-2xl font-bold text-slate-800">
              {customer.full_name}
            </h2>

            <p className="text-sm text-slate-500 mt-2 flex items-center gap-2">
              <Mail size={16} />
              {customer.email}
            </p>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-50 text-green-700 text-sm font-semibold">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              Customer Profile
            </span>
          </div>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Monthly Income */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                Monthly Income
              </p>

              <h2 className="text-2xl font-bold text-slate-800 mt-2">
                ₹{Number(customer.monthly_income || 0).toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Wallet className="text-green-600" size={24} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-3">
            Customer's reported monthly income
          </p>
        </div>

        {/* Employment Type */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500 font-medium">
                Employment Type
              </p>

              <h2 className="text-xl font-bold text-slate-800 mt-2">
                {customer.employment_type || "Not provided"}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <BriefcaseBusiness className="text-purple-600" size={24} />
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-3">
            Current employment category
          </p>
        </div>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-7">
          <div className="w-11 h-11 rounded-xl bg-blue-100 flex items-center justify-center">
            <UserRound className="text-blue-600" size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Personal Information
            </h2>

            <p className="text-sm text-slate-500">
              Customer's basic contact information
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7">
          {details.map((item, index) => {
            const Icon = item.icon;

            return (
              <div key={index} className="flex items-start gap-4">
                <div className="w-11 h-11 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center">
                  <Icon size={20} className="text-slate-600" />
                </div>

                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-medium mb-1">
                    {item.label}
                  </p>

                  <p className="text-sm font-semibold text-slate-800 break-words">
                    {item.value || "Not provided"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Financial & Employment Information */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-7">
          <div className="w-11 h-11 rounded-xl bg-purple-100 flex items-center justify-center">
            <BriefcaseBusiness className="text-purple-600" size={21} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Financial & Employment Details
            </h2>

            <p className="text-sm text-slate-500">
              Income and employment information
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="p-5 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-2 text-slate-500 mb-3">
              <Wallet size={18} />
              <span className="text-sm font-medium">Monthly Income</span>
            </div>

            <p className="text-xl font-bold text-slate-800">
              ₹{Number(customer.monthly_income || 0).toLocaleString("en-IN")}
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-2 text-slate-500 mb-3">
              <BriefcaseBusiness size={18} />
              <span className="text-sm font-medium">Employment Type</span>
            </div>

            <p className="text-xl font-bold text-slate-800">
              {customer.employment_type || "Not provided"}
            </p>
          </div>

          <div className="p-5 bg-slate-50 rounded-xl sm:col-span-2">
            <div className="flex items-center gap-2 text-slate-500 mb-3">
              <Hash size={18} />
              <span className="text-sm font-medium">Customer Reference ID</span>
            </div>

            <p className="text-lg font-bold text-slate-800">#{customer.id}</p>
          </div>
        </div>
      </div>

      {/* Customer Loans */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Customer Loans</h2>
            <p className="text-sm text-slate-500 mt-1">
              Loans and repayment overview for this customer.
            </p>
          </div>
          <div className="w-11 h-11 shrink-0 rounded-xl bg-green-50 flex items-center justify-center">
            <Wallet className="text-green-600" size={21} />
          </div>
        </div>

        {customer.loan_summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
            {[
              {
                label: "Total Loans",
                value: customer.loan_summary.total_loans.toString(),
              },
              {
                label: "Total Principal",
                value: formatCurrency(customer.loan_summary.total_principal),
              },
              {
                label: "Total Interest",
                value: formatCurrency(customer.loan_summary.total_interest),
              },
              {
                label: "Total Repayment",
                value: formatCurrency(customer.loan_summary.total_repayment),
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="mt-1 font-semibold text-slate-800">{item.value}</p>
              </div>
            ))}
          </div>
        )}

        {loans.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Loan</th>
                  <th className="px-4 py-3 font-semibold">Principal</th>
                  <th className="px-4 py-3 font-semibold">Interest</th>
                  <th className="px-4 py-3 font-semibold">Total Repayment</th>
                  <th className="px-4 py-3 font-semibold">Monthly EMI</th>
                  <th className="px-4 py-3 font-semibold">Tenure</th>
                  <th className="px-4 py-3 font-semibold">Paid</th>
                  <th className="px-4 py-3 font-semibold">Outstanding</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3" aria-label="View loan details" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loans.map((loan: CustomerLoan) => (
                  <tr
                    key={loan.id}
                    role="link"
                    tabIndex={0}
                    aria-label={`View loan ${loan.id} details`}
                    onClick={() => navigate(`/loans/${loan.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        navigate(`/loans/${loan.id}`);
                      }
                    }}
                    className="cursor-pointer text-slate-700 transition hover:bg-blue-50/60 focus:bg-blue-50 focus:outline-none"
                  >
                    <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                      #{loan.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {formatCurrency(loan.principal_amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {formatCurrency(loan.interest_amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-800">
                      {formatCurrency(loan.total_repayment)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {formatCurrency(loan.monthly_emi)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {loan.tenure_months} months
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      {formatCurrency(loan.total_paid)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-800">
                      {formatCurrency(loan.outstanding_amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getLoanStatusStyle(
                          loan.status,
                        )}`}
                      >
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <ChevronRight className="text-slate-400" size={18} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">
            This customer has no loans yet.
          </p>
        )}
      </div>

      {/* Create Loan Modal */}
      {isLoanModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => {
            if (!loanLoading) setIsLoanModalOpen(false);
          }}
        >
          <div
            className="bg-white w-full max-w-xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Create New Loan
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Enter loan details for this customer.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsLoanModalOpen(false)}
                disabled={loanLoading}
                className="text-slate-400 hover:text-red-500 transition disabled:opacity-50"
              >
                <X size={24} />
              </button>
            </div>

            {/* Customer Information */}
            <div className="mx-6 mt-6 p-4 bg-blue-50 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-xs text-blue-600 font-medium">Customer</p>

                <p className="text-sm font-bold text-slate-800 mt-1">
                  {customer.full_name}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-blue-600 font-medium">Customer ID</p>

                <p className="text-sm font-bold text-slate-800 mt-1">
                  #{customer.id}
                </p>
              </div>
            </div>

            {/* Loan Form */}
            <form onSubmit={handleCreateLoan} className="p-6 space-y-5">
              {/* Principal Amount */}
              <div>
                <label
                  htmlFor="principal_amount"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Principal Amount (₹)
                </label>

                <div className="relative">
                  <IndianRupee
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="principal_amount"
                    type="text"
                    inputMode="decimal"
                    name="principal_amount"
                    placeholder="Enter principal amount"
                    required
                    value={loanFormData.principal_amount}
                    onChange={handleLoanChange}
                    className="w-full border border-slate-200 rounded-xl p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Enter a positive amount with up to 2 decimal places.
                </p>
              </div>

              {/* Flat Interest Rate */}
              <div>
                <label
                  htmlFor="flat_interest_rate"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Flat Interest Rate (%)
                </label>

                <div className="relative">
                  <Percent
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="flat_interest_rate"
                    type="text"
                    inputMode="decimal"
                    name="flat_interest_rate"
                    placeholder="Enter flat interest rate"
                    required
                    value={loanFormData.flat_interest_rate}
                    onChange={handleLoanChange}
                    className="w-full border border-slate-200 rounded-xl p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Enter a non-negative rate with up to 2 decimal places.
                </p>
              </div>

              {/* Tenure Months */}
              <div>
                <label
                  htmlFor="tenure_months"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Tenure (Months)
                </label>

                <div className="relative">
                  <CalendarDays
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="tenure_months"
                    type="text"
                    inputMode="numeric"
                    name="tenure_months"
                    placeholder="Enter tenure in months"
                    required
                    value={loanFormData.tenure_months}
                    onChange={handleLoanChange}
                    className="w-full border border-slate-200 rounded-xl p-3 pl-10 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Enter a whole number of months greater than 0.
                </p>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLoanModalOpen(false)}
                  disabled={loanLoading}
                  className="px-5 py-3 rounded-xl border cursor-pointer border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loanLoading}
                  className="flex items-center cursor-pointer gap-2 px-5 py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold transition disabled:opacity-50"
                >
                  {loanLoading && (
                    <Loader2 size={18} className="animate-spin" />
                  )}

                  {loanLoading ? "Creating Loan..." : "Create Loan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Edit Customer Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Edit Customer
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Update customer information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                disabled={adding}
                className="text-slate-400 hover:text-red-500 transition disabled:opacity-50 cursor-pointer"
              >
                <X size={24} />
              </button>
            </div>

            {/* Edit Form */}
            <form
              onSubmit={handleUpdateCustomer}
              noValidate
              className="p-6 space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="full_name"
                    placeholder="Customer Full Name"
                    required
                    aria-invalid={Boolean(formErrors.full_name)}
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.full_name ? "border-red-500" : "border-slate-200"
                    }`}
                    value={formData.full_name}
                    onChange={handleChange}
                  />
                  {formErrors.full_name && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.full_name}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="email"
                    name="email"
                    placeholder="Customer Email"
                    required
                    aria-invalid={Boolean(formErrors.email)}
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.email ? "border-red-500" : "border-slate-200"
                    }`}
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {formErrors.email && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="tel"
                    inputMode="numeric"
                    name="phone"
                    placeholder="Customer Phone"
                    required
                    maxLength={10}
                    aria-invalid={Boolean(formErrors.phone)}
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.phone ? "border-red-500" : "border-slate-200"
                    }`}
                    value={formData.phone}
                    onChange={handleChange}
                  />
                  {formErrors.phone ? (
                    <p className="mt-1 text-sm text-red-600">{formErrors.phone}</p>
                  ) : (
                    <p className="mt-1 text-xs text-slate-500">Enter exactly 10 digits.</p>
                  )}
                </div>

                {/* Monthly Income */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Monthly Income <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="number"
                    name="monthly_income"
                    placeholder="Monthly Income"
                    min="0"
                    step="0.01"
                    required
                    aria-invalid={Boolean(formErrors.monthly_income)}
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.monthly_income ? "border-red-500" : "border-slate-200"
                    }`}
                    value={formData.monthly_income}
                    onChange={handleChange}
                  />
                  {formErrors.monthly_income && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.monthly_income}</p>
                  )}
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="address"
                    placeholder="Customer Address"
                    required
                    aria-invalid={Boolean(formErrors.address)}
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.address ? "border-red-500" : "border-slate-200"
                    }`}
                    value={formData.address}
                    onChange={handleChange}
                  />
                  {formErrors.address && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.address}</p>
                  )}
                </div>

                {/* Employment Type */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Employment Type <span className="text-red-500">*</span>
                  </label>

                  <select
                    name="employment_type"
                    required
                    aria-invalid={Boolean(formErrors.employment_type)}
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white ${
                      formErrors.employment_type ? "border-red-500" : "border-slate-200"
                    }`}
                    value={formData.employment_type}
                    onChange={handleChange}
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self Employed">Self Employed</option>
                    <option value="Business">Business</option>
                    <option value="Unemployed">Unemployed</option>
                  </select>
                  {formErrors.employment_type && (
                    <p className="mt-1 text-sm text-red-600">{formErrors.employment_type}</p>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  disabled={adding}
                  className="px-5 py-3 rounded-xl cursor-pointer border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={adding}
                  className="flex items-center gap-2 cursor-pointer px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition disabled:opacity-50"
                >
                  {adding && <Loader2 size={18} className="animate-spin" />}
                  {adding ? "Updating..." : "Update Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDetails;
