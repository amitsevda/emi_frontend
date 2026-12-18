import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "../app/hooks";

import {
  addCustomer,
  fetchCustomers,
} from "../features/customers/customerSlice";
import { toast } from "react-toastify";

type CustomerFormField =
  | "full_name"
  | "email"
  | "phone"
  | "address"
  | "monthly_income"
  | "employment_type";

type CustomerFormErrors = Partial<Record<CustomerFormField, string>>;

const customerFormFields: CustomerFormField[] = [
  "full_name",
  "email",
  "phone",
  "address",
  "monthly_income",
  "employment_type",
];

const validateCustomerField = (
  field: CustomerFormField,
  value: string,
): string => {
  if (!value.trim()) {
    const labels: Record<CustomerFormField, string> = {
      full_name: "Full name",
      email: "Email address",
      phone: "Phone number",
      address: "Address",
      monthly_income: "Monthly income",
      employment_type: "Employment type",
    };
    return `${labels[field]} is required.`;
  }

  if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return "Enter a valid email address.";
  }

  if (field === "phone") {
    if (!/^[6-9]/.test(value)) {
      return "Phone number must start with a digit from 6 to 9.";
    }
    if (!/^[6-9]\d{9}$/.test(value)) {
      return "Phone number must contain exactly 10 digits.";
    }
  }

  if (
    field === "monthly_income" &&
    (!Number.isFinite(Number(value)) || Number(value) < 0)
  ) {
    return "Enter a valid non-negative monthly income.";
  }

  return "";
};

const Customers: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { customers, pagination, loading, adding, error } = useAppSelector(
    (state) => state.customers,
  );

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [showForm, setShowForm] = useState(false);
  const [formErrors, setFormErrors] = useState<CustomerFormErrors>({});

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    monthly_income: "",
    employment_type: "Salaried",
  });

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    void dispatch(fetchCustomers({ page, limit, search: debouncedSearch }));
  }, [debouncedSearch, dispatch, limit, page]);

  // Reset form.
  const resetForm = () => {
    setFormData({
      full_name: "",
      email: "",
      phone: "",
      address: "",
      monthly_income: "",
      employment_type: "Salaried",
    });
    setFormErrors({});
  };

  const updateFormField = (field: CustomerFormField, value: string) => {
    setFormData((current) => ({ ...current, [field]: value }));

    const fieldError = validateCustomerField(field, value);
    setFormErrors((current) => {
      const next = { ...current };
      if (fieldError) {
        next[field] = fieldError;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  // Add customer.
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors: CustomerFormErrors = {};
    customerFormFields.forEach((field) => {
      const fieldError = validateCustomerField(field, formData[field]);
      if (fieldError) validationErrors[field] = fieldError;
    });
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload = {
      full_name: formData.full_name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      monthly_income: Number(formData.monthly_income),
      employment_type: formData.employment_type,
    };

    try {
      await dispatch(addCustomer(payload)).unwrap();

      toast.success("Customer added successfully!");

      resetForm();
      setShowForm(false);
      if (page === 1) {
        void dispatch(
          fetchCustomers({ page: 1, limit, search: debouncedSearch }),
        );
      } else {
        setPage(1);
      }
    } catch (error: any) {
      toast.error(error || "Failed to add customer");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Customers</h1>

          <p className="text-slate-500 mt-1">
            Manage all registered customers.
          </p>
        </div>

        <button
          onClick={() => {
            setFormErrors({});
            setShowForm(true);
          }}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl cursor-pointer transition"
        >
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {/* Add Customer Popup Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 h-full backdrop-blur-sm p-4"
          onClick={() => {
            if (!adding) {
              setFormErrors({});
              setShowForm(false);
            }
          }}
        >
          <div
            className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800">
                  Add New Customer
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  Enter customer details below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!adding) {
                    setFormErrors({});
                    setShowForm(false);
                  }
                }}
                disabled={adding}
                className="text-slate-400 hover:text-red-500 transition disabled:opacity-50"
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Form */}
            <form
              onSubmit={handleAddCustomer}
              noValidate
              className="p-6 space-y-5"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="customer-full-name"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Full Name <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="customer-full-name"
                    type="text"
                    placeholder="Customer Full Name"
                    required
                    aria-invalid={Boolean(formErrors.full_name)}
                    aria-describedby={
                      formErrors.full_name ? "customer-full-name-error" : undefined
                    }
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 ${
                      formErrors.full_name
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.full_name}
                    onChange={(event) =>
                      updateFormField("full_name", event.target.value)
                    }
                  />
                  {formErrors.full_name && (
                    <p
                      id="customer-full-name-error"
                      role="alert"
                      className="mt-1 text-sm text-red-500"
                    >
                      {formErrors.full_name}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="customer-email"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="customer-email"
                    type="email"
                    placeholder="Email Address"
                    required
                    aria-invalid={Boolean(formErrors.email)}
                    aria-describedby={
                      formErrors.email ? "customer-email-error" : undefined
                    }
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 ${
                      formErrors.email
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.email}
                    onChange={(event) =>
                      updateFormField("email", event.target.value)
                    }
                  />
                  {formErrors.email && (
                    <p
                      id="customer-email-error"
                      role="alert"
                      className="mt-1 text-sm text-red-500"
                    >
                      {formErrors.email}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="customer-phone"
                    type="tel"
                    placeholder="Phone Number"
                    required
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    title="Enter exactly 10 digits, starting with 6, 7, 8, or 9"
                    aria-invalid={Boolean(formErrors.phone)}
                    aria-describedby={
                      formErrors.phone ? "customer-phone-error" : undefined
                    }
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 ${
                      formErrors.phone
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.phone}
                    onChange={(event) =>
                      updateFormField(
                        "phone",
                        event.target.value.replace(/\D/g, "").slice(0, 10),
                      )
                    }
                  />
                  {formErrors.phone && (
                    <p
                      id="customer-phone-error"
                      role="alert"
                      className="mt-1 text-sm text-red-500"
                    >
                      {formErrors.phone}
                    </p>
                  )}
                </div>

                {/* Monthly Income */}
                <div>
                  <label
                    htmlFor="customer-monthly-income"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Monthly Income <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="customer-monthly-income"
                    type="number"
                    placeholder="Monthly Income"
                    min="0"
                    required
                    aria-invalid={Boolean(formErrors.monthly_income)}
                    aria-describedby={
                      formErrors.monthly_income
                        ? "customer-monthly-income-error"
                        : undefined
                    }
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 ${
                      formErrors.monthly_income
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.monthly_income}
                    onChange={(event) =>
                      updateFormField("monthly_income", event.target.value)
                    }
                  />
                  {formErrors.monthly_income && (
                    <p
                      id="customer-monthly-income-error"
                      role="alert"
                      className="mt-1 text-sm text-red-500"
                    >
                      {formErrors.monthly_income}
                    </p>
                  )}
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="customer-address"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Address <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="customer-address"
                    type="text"
                    placeholder="Customer Address"
                    required
                    aria-invalid={Boolean(formErrors.address)}
                    aria-describedby={
                      formErrors.address ? "customer-address-error" : undefined
                    }
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 ${
                      formErrors.address
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.address}
                    onChange={(event) =>
                      updateFormField("address", event.target.value)
                    }
                  />
                  {formErrors.address && (
                    <p
                      id="customer-address-error"
                      role="alert"
                      className="mt-1 text-sm text-red-500"
                    >
                      {formErrors.address}
                    </p>
                  )}
                </div>

                {/* Employment Type */}
                <div className="md:col-span-2">
                  <label
                    htmlFor="customer-employment-type"
                    className="block text-sm font-medium text-slate-700 mb-2"
                  >
                    Employment Type <span className="text-red-500">*</span>
                  </label>

                  <select
                    id="customer-employment-type"
                    required
                    aria-invalid={Boolean(formErrors.employment_type)}
                    aria-describedby={
                      formErrors.employment_type
                        ? "customer-employment-type-error"
                        : undefined
                    }
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 bg-white ${
                      formErrors.employment_type
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.employment_type}
                    onChange={(event) =>
                      updateFormField("employment_type", event.target.value)
                    }
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self Employed">Self Employed</option>
                    <option value="Business">Business</option>
                    <option value="Unemployed">Unemployed</option>
                  </select>
                  {formErrors.employment_type && (
                    <p
                      id="customer-employment-type-error"
                      role="alert"
                      className="mt-1 text-sm text-red-500"
                    >
                      {formErrors.employment_type}
                    </p>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setFormErrors({});
                    setShowForm(false);
                  }}
                  disabled={adding}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-3 rounded-xl transition disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={adding}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl transition"
                >
                  {adding ? "Saving..." : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Table */}
      <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
        {/* Search */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              placeholder="Search customers..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              aria-label="Search customers"
              className="w-full border rounded-xl pl-10 pr-10 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {search.trim() !== debouncedSearch && (
              <Loader2
                className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-600"
                size={17}
                aria-label="Searching customers"
              />
            )}
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-500">
            Rows per page
            <select
              value={limit}
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </label>
        </div>

        {/* Total Customers */}
        <p className="text-sm text-slate-500 mb-4">
          Total Customers: {pagination.totalRecords}
        </p>

        {/* Loading / Error / Table */}
        {loading ? (
          <div className="text-center py-10 text-slate-500">
            Loading customers...
          </div>
        ) : error ? (
          <div className="text-center py-10 text-red-500">
            {error}

            <button
              onClick={() =>
                dispatch(
                  fetchCustomers({ page, limit, search: debouncedSearch }),
                )
              }
              className="block mx-auto mt-3 text-blue-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead>
                <tr className="border-b text-sm text-slate-500">
                  <th className="pb-4">Customer ID</th>
                  <th className="pb-4">Name</th>
                  <th className="pb-4">Email</th>
                  <th className="pb-4">Phone</th>
                  <th className="pb-4">Loans</th>
                  <th className="pb-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => navigate(`/customers/${customer.id}`)}
                    className="border-b last:border-0 hover:bg-slate-50 transition cursor-pointer"
                  >
                    <td className="py-4 text-sm pl-4">{customer.id}</td>

                    <td className="py-4 text-sm font-semibold text-slate-800">
                      {customer.full_name}
                    </td>

                    <td className="py-4 text-sm text-slate-500">
                      {customer.email}
                    </td>

                    <td className="py-4 text-sm">{customer.phone}</td>

                    <td className="py-4 text-sm">0</td>

                    <td className="py-4">
                      <button
                        onClick={() => navigate(`/customers/${customer.id}`)}
                        className="text-blue-600 hover:text-blue-800 transition cursor-pointer"
                        title="View customer"
                      >
                        <Eye size={19} />
                      </button>
                    </td>
                  </tr>
                ))}

                {customers.length === 0 && (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-500">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              {pagination.totalRecords === 0
                ? "No customers to show"
                : `Showing ${(page - 1) * limit + 1}–${Math.min(
                    (page - 1) * limit + customers.length,
                    pagination.totalRecords,
                  )} of ${pagination.totalRecords} customers`}
            </p>
            <nav
              aria-label="Customer pages"
              className="flex items-center gap-1"
            >
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                aria-label="Previous page"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="px-3 text-sm text-slate-600">
                Page {page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1),
                  )
                }
                disabled={page >= pagination.totalPages || loading}
                aria-label="Next page"
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default Customers;
