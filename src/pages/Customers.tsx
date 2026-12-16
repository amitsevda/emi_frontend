import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Eye, X } from "lucide-react";

import { useAppDispatch, useAppSelector } from "../app/hooks";

import {
  addCustomer,
  fetchCustomers,
} from "../features/customers/customerSlice";

const Customers: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { customers, loading, adding, error } = useAppSelector(
    (state) => state.customers,
  );

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [phoneError, setPhoneError] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    monthly_income: "",
    employment_type: "Salaried",
  });

  // Fetch customers when component mounts.
  useEffect(() => {
    dispatch(fetchCustomers());
  }, [dispatch]);

  // Search customers.
  const filteredCustomers = customers.filter((customer) =>
    `${customer.full_name} ${customer.email} ${customer.phone}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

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
    setPhoneError("");
  };

  // Add customer.
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      !formData.address.trim() ||
      !formData.monthly_income
    ) {
      alert("Please fill all fields");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.trim())) {
      setPhoneError("Phone number must contain exactly 10 digits");
      return;
    }

    setPhoneError("");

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

      alert("Customer added successfully!");

      resetForm();
      setShowForm(false);
    } catch (error: any) {
      alert(error || "Failed to add customer");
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
            setPhoneError("");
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
              setPhoneError("");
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
                    setPhoneError("");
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
            <form onSubmit={handleAddCustomer} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    placeholder="Customer Full Name"
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        full_name: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="tel"
                    placeholder="Phone Number"
                    required
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    title="Enter exactly 10 digits"
                    className={`w-full border rounded-xl p-3 outline-none focus:ring-2 ${
                      phoneError
                        ? "border-red-500 focus:ring-red-500"
                        : "border-slate-200 focus:ring-blue-500"
                    }`}
                    value={formData.phone}
                    onChange={(e) => {
                      setPhoneError("");
                      setFormData({
                        ...formData,
                        phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                      });
                    }}
                  />
                  {phoneError && (
                    <p className="mt-1 text-sm text-red-500">{phoneError}</p>
                  )}
                </div>

                {/* Monthly Income */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Monthly Income
                  </label>

                  <input
                    type="number"
                    placeholder="Monthly Income"
                    min="0"
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.monthly_income}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        monthly_income: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Address
                  </label>

                  <input
                    type="text"
                    placeholder="Customer Address"
                    required
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        address: e.target.value,
                      })
                    }
                  />
                </div>

                {/* Employment Type */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Employment Type
                  </label>

                  <select
                    className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    value={formData.employment_type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        employment_type: e.target.value,
                      })
                    }
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self Employed">Self Employed</option>
                    <option value="Business">Business</option>
                    <option value="Unemployed">Unemployed</option>
                  </select>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-end gap-3 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setPhoneError("");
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
        <div className="relative max-w-sm mb-6">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />

          <input
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Total Customers */}
        <p className="text-sm text-slate-500 mb-4">
          Total Customers: {customers.length}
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
              onClick={() => dispatch(fetchCustomers())}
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
                {filteredCustomers.map((customer) => (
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

                {filteredCustomers.length === 0 && (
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
      </div>
    </div>
  );
};

export default Customers;
