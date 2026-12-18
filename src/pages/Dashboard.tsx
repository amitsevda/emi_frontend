
import React, { useEffect, useState } from "react";

import {
  Users,
  Wallet,
  CreditCard,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";

import StatsCard from "../components/StatsCard";
import { getDashboardData } from "../services/api";

interface DashboardData {
  totalCustomers: number;
  totalLoans: number;
  pendingPayments: string;
  totalDisbursed: string;
  loanSummary: {
    active: number;
    closed: number;
    pending: number;
    rejected: number;
  };
  recentLoanApplications: {
    loanId: number;
    customerName: string;
    customerEmail: string;
    loanAmount: number;
    monthlyEmi: number;
    tenureMonths: number;
    status: string;
    appliedAt: string;
  }[];
}

const Dashboard: React.FC = () => {
  const [dashboardData, setDashboardData] =
    useState<DashboardData | null>(null);

  const [loading, setLoading] = useState<boolean>(true);

  const [error, setError] = useState<string>("");

  // Fetch Dashboard Data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardData();

      if (response.success) {
        setDashboardData(response.data);
      }
    } catch (error: any) {
      console.error("Dashboard API Error:", error);

      setError(
        error.response?.data?.message ||
        "Failed to fetch dashboard data"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Loading State
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-lvh">
        <p className="text-slate-500 text-lg">
          Loading dashboard...
        </p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="bg-red-50 text-red-600 p-5 rounded-xl h-auto flex justify-center items-center min-h-lvh">
        {error}
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const {
    totalCustomers,
    totalLoans,
    pendingPayments,
    totalDisbursed,
    loanSummary,
    recentLoanApplications,
  } = dashboardData;

  // Calculate percentage
  const percentage = (count: number) =>
    totalLoans > 0
      ? Math.round((count / totalLoans) * 100)
      : 0;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h1>

        <p className="text-slate-500 mt-1">
          Welcome back! Here's what's happening with your loans.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatsCard
          title="Total Customers"
          value={totalCustomers.toString()}
          change="Registered customers"
          icon={Users}
          color="bg-blue-100 text-blue-600"
        />

        <StatsCard
          title="Total Loans"
          value={totalLoans.toString()}
          change="All applications"
          icon={Wallet}
          color="bg-purple-100 text-purple-600"
        />

        <StatsCard
          title="Total Disbursed"
          value={`₹${Number(totalDisbursed).toLocaleString("en-IN")}`}
          change="Disbursed principal"
          icon={IndianRupee}
          color="bg-green-100 text-green-600"
        />

        <StatsCard
          title="Pending Payments"
          value={Number(pendingPayments).toString()}
          change="Awaiting payment"
          icon={CreditCard}
          color="bg-orange-100 text-orange-600"
        />

      </div>

      {/* Recent Loans and Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Recent Loans */}
        
{/* Recent Loans */}
<div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-6">

  <div className="flex justify-between items-center mb-6">
    <div>
      <h2 className="font-bold text-lg text-slate-800">
        Recent Loan Applications
      </h2>

      <p className="text-sm text-slate-500">
        Latest loan activity
      </p>
    </div>

    <span className="text-blue-600 text-sm font-semibold">
      Recent
    </span>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full text-left min-w-[850px]">

      <thead>
        <tr className="text-xs text-slate-500 border-b">
          <th className="pb-4">Loan ID</th>
          <th className="pb-4">Customer</th>
          <th className="pb-4">Loan Amount</th>
          <th className="pb-4">Monthly EMI</th>
          <th className="pb-4">Tenure</th>
          <th className="pb-4">Status</th>
          <th className="pb-4">Applied Date</th>
        </tr>
      </thead>

      <tbody>
        {recentLoanApplications.map((loan) => (

          <tr key={loan.loanId} className="border-b last:border-0">

            {/* Loan ID */}
            <td className="py-4 text-sm font-medium">
              {(loan.loanId)}
            </td>

            {/* Customer */}
            <td className="py-4">
              <div className="text-sm font-semibold text-slate-800">
                {loan.customerName}
              </div>

              <div className="text-xs text-slate-500 mt-1">
                {loan.customerEmail}
              </div>
            </td>

            {/* Loan Amount */}
            <td className="py-4 text-sm font-semibold">
              ₹{Number(loan.loanAmount).toLocaleString("en-IN")}
            </td>

            {/* Monthly EMI */}
            <td className="py-4 text-sm">
              ₹{Number(loan.monthlyEmi).toLocaleString("en-IN")}
            </td>

            {/* Tenure */}
            <td className="py-4 text-sm">
              {loan.tenureMonths} Months
            </td>

            {/* Status */}
            <td className="py-4">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize
                  ${
                    loan.status === "disbursed"
                      ? "bg-green-100 text-green-700"
                      : loan.status === "rejected"
                      ? "bg-red-100 text-red-700"
                      : loan.status === "pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : loan.status === "approved"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-slate-100 text-slate-700"
                  }`}
              >
                {loan.status}
              </span>
            </td>

            {/* Applied Date */}
            <td className="py-4 text-sm text-slate-600 whitespace-nowrap">
              {new Date(loan.appliedAt).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </td>

          </tr>

        ))}

        {recentLoanApplications.length === 0 && (
          <tr>
            <td
              colSpan={7}
              className="text-center py-8 text-slate-500"
            >
              No loan applications available.
            </td>
          </tr>
        )}

      </tbody>
    </table>
  </div>

</div>


        {/* Loan Summary */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">

          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg text-slate-800">
                Loan Summary
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Current loan distribution
              </p>
            </div>

            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Wallet size={21} />
            </div>
          </div>

          <div className="mt-6 space-y-5">

            {[
              {
                label: "Active",
                count: loanSummary.active,
                dot: "bg-green-500",
                progress: "bg-green-500",
                badge: "bg-green-50 text-green-700",
              },
              {
                label: "Closed",
                count: loanSummary.closed,
                dot: "bg-blue-500",
                progress: "bg-blue-500",
                badge: "bg-blue-50 text-blue-700",
              },
              {
                label: "Pending",
                count: loanSummary.pending,
                dot: "bg-yellow-500",
                progress: "bg-yellow-500",
                badge: "bg-yellow-50 text-yellow-700",
              },
              {
                label: "Rejected",
                count: loanSummary.rejected,
                dot: "bg-red-500",
                progress: "bg-red-500",
                badge: "bg-red-50 text-red-700",
              },
            ].map((item) => {

              const itemPercentage = percentage(item.count);

              return (
                <div key={item.label}>

                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                      <span className="text-sm font-medium text-slate-700">
                        {item.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${item.badge}`}>
                        {item.count}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 w-9 text-right">
                        {itemPercentage}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-2 ${item.progress} rounded-full transition-all duration-500`}
                      style={{
                        width: `${itemPercentage}%`,
                      }}
                    />
                  </div>

                </div>
              );
            })}

          </div>

          <div className="border-t border-slate-100 mt-6 pt-5">

            <p className="text-sm text-slate-500">
              Total loan applications
            </p>

            <div className="flex justify-between items-center mt-2">

              <h3 className="text-3xl font-bold text-slate-800">
                {totalLoans}
              </h3>

              <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                <ArrowUpRight className="text-green-600" size={21} />
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
