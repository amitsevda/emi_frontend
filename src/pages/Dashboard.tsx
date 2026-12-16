
import React from "react";

import {
  Users,
  Wallet,
  CreditCard,
  IndianRupee,
  ArrowUpRight,
} from "lucide-react";

import StatsCard from "../components/StatsCard";

import { useAppSelector } from "../app/hooks";

const Dashboard: React.FC = () => {

  // Get Redux data
  const customers = useAppSelector(
    (state) => state.customers.customers
  );

  const loans = useAppSelector(
    (state) => state.loans.loans
  );

  const payments = useAppSelector(
    (state) => state.payments.payments
  );

  // Calculate dashboard statistics
  const totalCustomers = customers.length;

  const totalLoans = loans.length;

  const totalDisbursed = loans
    .filter((loan) => loan.status === "disbursed" || loan.status === "closed")
    .reduce((total, loan) => total + loan.principalAmount, 0);

  const pendingPayments = payments.filter(
    (payment) => false
  ).length;

  // Latest loans
  const recentLoans = [...loans].slice(-4).reverse();

  // Loan status statistics
  const approvedLoans = loans.filter(
    (loan) => loan.status === "approved"
  ).length;

  const pendingLoans = loans.filter(
    (loan) => loan.status === "pending"
  ).length;

  const rejectedLoans = loans.filter(
    (loan) => loan.status === "rejected"
  ).length;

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
          value={`₹${totalDisbursed.toLocaleString("en-IN")}`}
          change="Disbursed principal"
          icon={IndianRupee}
          color="bg-green-100 text-green-600"
        />

        <StatsCard
          title="Pending Payments"
          value={pendingPayments.toString()}
          change="Awaiting payment"
          icon={CreditCard}
          color="bg-orange-100 text-orange-600"
        />

      </div>

      {/* Recent Loans and Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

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
            <table className="w-full text-left min-w-[550px]">

              <thead>
                <tr className="text-xs text-slate-500 border-b">
                  <th className="pb-4">Loan ID</th>
                  <th className="pb-4">Customer</th>
                  <th className="pb-4">Amount</th>
                  <th className="pb-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentLoans.map((loan) => {

                  const customer: any = customers.find(
                    (c) => c.id === loan.customerId
                  );

                  return (
                    <tr key={loan.id} className="border-b last:border-0">

                      <td className="py-4 text-sm font-medium">
                        LN{String(loan.id).padStart(3, "0")}
                      </td>

                      <td className="py-4 text-sm">
                        {customer?.name ?? "Unknown Customer"}
                      </td>

                      <td className="py-4 text-sm font-semibold">
                        ₹{loan.principalAmount.toLocaleString("en-IN")}
                      </td>

                      <td className="py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          {loan.status}
                        </span>
                      </td>

                    </tr>
                  );
                })}

                {recentLoans.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-500">
                      No loan applications available.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

        </div>

        {/* Loan Summary */}
        <div className="bg-[#102A43] rounded-2xl p-6 text-white">

          <h2 className="font-bold text-lg">
            Loan Summary
          </h2>

          <p className="text-slate-300 text-sm mt-1">
            Current loan distribution
          </p>

          <div className="mt-8 space-y-6">

            {[
              {
                label: "Approved",
                count: approvedLoans,
                color: "bg-green-400",
              },
              {
                label: "Pending",
                count: pendingLoans,
                color: "bg-yellow-400",
              },
              {
                label: "Rejected",
                count: rejectedLoans,
                color: "bg-red-400",
              },
            ].map((item) => (

              <div key={item.label}>

                <div className="flex justify-between text-sm mb-2">
                  <span>{item.label}</span>
                  <span>{percentage(item.count)}%</span>
                </div>

                <div className="h-2 bg-slate-600 rounded-full">
                  <div
                    className={`h-2 ${item.color} rounded-full`}
                    style={{
                      width: `${percentage(item.count)}%`,
                    }}
                  />
                </div>

              </div>

            ))}

          </div>

          <div className="border-t border-slate-600 mt-8 pt-5">

            <p className="text-sm text-slate-300">
              Total loan applications
            </p>

            <div className="flex justify-between items-center mt-2">

              <h3 className="text-3xl font-bold">
                {totalLoans}
              </h3>

              <ArrowUpRight className="text-green-400" size={25} />

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
