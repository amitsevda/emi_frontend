import React from "react";
import { Menu, Bell, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const email = localStorage.getItem("email") || "";
  const initial = email.trim().charAt(0).toUpperCase() || "A";
  const role =
    localStorage.getItem("is_superadmin") === "true" ? "Super admin" : "Member";

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("is_superadmin");
    localStorage.removeItem("email");
    navigate("/login");
  };

  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden text-slate-600"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="font-semibold text-slate-800">
            Admin Panel
          </h2>
          <p className="text-xs text-slate-500">
            Loan Management System
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative text-slate-500">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="hidden sm:block text-right">
          <p className="text-sm font-semibold text-slate-800">
            {email || "Admin"}
          </p>
          <p className="text-xs text-slate-500">
            {role}
          </p>
        </div>

        <button
          onClick={() => navigate("/admin")}
          title="Administration"
          aria-label="Open administration settings"
          className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold cursor-pointer transition hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {initial}
        </button>

        <button
          onClick={handleLogout}
          title="Logout"
          className="text-slate-500 hover:text-red-600"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
};

export default Navbar;