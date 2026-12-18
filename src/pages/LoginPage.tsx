import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { adminLoginApi } from "../services/api";

const LoginPage: React.FC = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await adminLoginApi({
        email: email,
        password: password,
      });

      if (response.status) {
        // Store token in localStorage
        localStorage.setItem("adminToken", response.token);
        localStorage.setItem("is_superadmin", response.admin.is_superadmin.toString());
        localStorage.setItem("email", response.admin.email.toString());

        toast.success(response.message);

        navigate("/");
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (token) {
      navigate("/", { replace: true });
    }
  }, [navigate]);
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left Section */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#102A43] text-white flex-col justify-between p-12">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-500 flex items-center justify-center text-2xl font-bold">
              E
            </div>
            <span className="text-2xl font-bold">
              EMI<span className="text-blue-400">Finance</span>
            </span>
          </div>

          <div className="mt-32">
            <p className="text-blue-400 font-semibold mb-4">
              LOAN MANAGEMENT SYSTEM
            </p>

            <h1 className="text-5xl font-bold leading-tight">
              Manage your loans.
              <br />
              Simplify your finance.
            </h1>

            <p className="text-slate-300 mt-6 text-lg leading-8 max-w-lg">
              A smarter way to manage customers, loan applications, EMI
              schedules and payments from one secure dashboard.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-600 pt-6 text-slate-400 text-sm">
          © 2026 EMI Finance. All rights reserved.
        </div>
      </div>

      {/* Right Section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
              E
            </div>
            <span className="text-2xl font-bold text-slate-800">
              EMI Finance
            </span>
          </div>

          <div className="mb-8">
            <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
              <svg
                className="w-7 h-7 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2m16-13a4 4 0 11-8 0 4 4 0 018 0zm4 13v-2a4 4 0 00-3-3.87"
                />
              </svg>
            </div>

            <h2 className="text-3xl font-bold text-slate-800">Admin Login</h2>

            <p className="text-slate-500 mt-2">
              Welcome back! Please enter your details.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-700">
                  Password
                </label>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-4 py-3.5 pr-16 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-blue-600 font-medium"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 cursor-pointer hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3.5 rounded-xl transition shadow-lg shadow-blue-200"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-500">
            Authorized administrators only.
          </div>

          <p className="text-center text-xs text-slate-400 mt-8">
            Secure Admin Portal · EMI Finance
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
