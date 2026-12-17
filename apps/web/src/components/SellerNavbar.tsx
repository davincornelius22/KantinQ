import React from "react";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  LogOut,
  Store,
} from "lucide-react";

export type SellerRoutePath = "/seller/dashboard" | "/seller/menu";

interface SellerNavbarProps {
  currentPath: string;
  canteenName: string;
  sellerUsername?: string;
  onNavigate: (path: SellerRoutePath) => void;
  onOpenQueueMonitor: () => void;
  onLogout: () => void;
}

export const SellerNavbar: React.FC<SellerNavbarProps> = ({
  currentPath,
  canteenName,
  sellerUsername,
  onNavigate,
  onOpenQueueMonitor,
  onLogout,
}) => {
  const navItems: {
    path: SellerRoutePath;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      path: "/seller/dashboard",
      label: "Dashboard Pesanan",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      path: "/seller/menu",
      label: "Manajemen Menu",
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-sm print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Seller Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-600/30 shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-lg font-extrabold tracking-tight text-white">
                  Kantin<span className="text-orange-400">Q</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm bg-orange-500/20 text-orange-300 border border-orange-500/30">
                  Portal Penjual
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block truncate max-w-[240px]">
                {canteenName}
                {sellerUsername ? ` • ${sellerUsername}` : ""}
              </p>
            </div>
          </div>

          {/* Seller Actions */}
          <nav
            aria-label="Navigasi Penjual"
            className="flex items-center gap-1.5 overflow-x-auto py-2"
          >
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => onNavigate(item.path)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-orange-600 text-white shadow-sm"
                      : "text-slate-300 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onOpenQueueMonitor}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-800 transition-all whitespace-nowrap cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>Lihat Pantau Antrean</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-rose-300 hover:text-white hover:bg-rose-600/80 transition-all whitespace-nowrap cursor-pointer ml-1"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};
