import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet
} from "react-router-dom";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
// import Customers from "./pages/Customers";
// import CustomerDetails from "./pages/CustomerDetails";
import Loans from "./pages/Loans";
import LoanDetails from "./pages/LoanDetails";
import Payments from "./pages/Payments";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Customers from "./pages/Customers";
import CustomerDetails from "./pages/CustomerDetails";
import AdminPage from "./pages/AdminPage";

// Demo-only route protection.
// Replace with backend-verified authentication.
const ProtectedRoute: React.FC = () => {
  const isLoggedIn = localStorage.getItem("adminToken");

  return isLoggedIn ? <Outlet /> : <Navigate to="/login" replace />;
};

const AdminLayout: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0">

        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
    <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <Routes>

        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>

            <Route path="/" element={<Dashboard />} />

            <Route path="/customers" element={<Customers />} />

            <Route
              path="/customers/:id"
              element={<CustomerDetails />}
            />

            <Route path="/loans" element={<Loans />} />

            <Route
              path="/loans/:id"
              element={<LoanDetails />}
            />

            <Route path="/payments" element={<Payments />} />

            <Route path="/admin" element={<AdminPage />} />

          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
};

export default App;