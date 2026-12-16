import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Wallet,
  CreditCard,
  X
} from "lucide-react";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Customers", path: "/customers", icon: Users },
    { name: "Loans", path: "/loans", icon: Wallet },
    { name: "Payments", path: "/payments", icon: CreditCard },
  ];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`fixed lg:static top-0 left-0 z-50 w-full xl:w-64 h-hull  bg-[#102A43] text-white flex flex-col transition-transform duration-300
        ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>

        <div className="h-20 flex items-center justify-between px-6 border-b border-slate-700">
          <h1 className="text-xl font-bold">
            EMI<span className="text-blue-400">Finance</span>
          </h1>

          <button className="lg:hidden" onClick={onClose}>
            <X size={22} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="text-xs text-slate-400 uppercase mb-4">
            Main Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                      isActive
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-700"
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-5 border-t border-slate-700">
          <p className="text-xs text-slate-400">
            EMI Finance Admin Panel
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Version 1.0.0
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;