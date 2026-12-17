import React from "react";
import {
  UtensilsCrossed,
  Users,
  QrCode,
  ClipboardList,
  Lock,
} from "lucide-react";

export type NavTab = "order" | "myorders" | "queue" | "canteen";

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  canteenName: string;
  cartItemCount?: number;
  sellerPortalHref?: string;
  onOpenSellerPortal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  canteenName,
  cartItemCount = 0,
  sellerPortalHref = "/seller/login",
  onOpenSellerPortal,
}) => {
  const tabs = [
    {
      id: "order" as NavTab,
      label: "Pesan Menu",
      icon: <UtensilsCrossed className="w-4 h-4" />,
      badge: cartItemCount > 0 ? cartItemCount : undefined,
    },
    {
      id: "myorders" as NavTab,
      label: "Pesanan Saya",
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      id: "queue" as NavTab,
      label: "Pantau Antrean",
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: "canteen" as NavTab,
      label: "QR Kantin",
      icon: <QrCode className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo & Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-linear-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900">
                  Kantin<span className="text-orange-600">Q</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-sm bg-orange-100 text-orange-800">
                  Kampus
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block truncate max-w-[200px]">
                {canteenName}
              </p>
            </div>
          </div>

          {/* Nav Tabs + Seller Portal Entry */}
          <div className="flex items-center min-w-0 gap-1 sm:gap-2">
            <nav className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto py-2 min-w-0">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`relative flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      isActive
                        ? "bg-orange-600 text-white shadow-sm shadow-orange-600/30"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className={`ml-0.5 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold rounded-full ${
                          isActive
                            ? "bg-white text-orange-600"
                            : "bg-orange-600 text-white"
                        }`}
                      >
                        {tab.badge > 9 ? "9+" : tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {onOpenSellerPortal && (
              <div className="shrink-0 pl-2 sm:pl-3 ml-0.5 border-l border-slate-200">
                <a
                  href={sellerPortalHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenSellerPortal();
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 hover:border-orange-400 text-slate-700 hover:text-orange-700 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span>Portal Penjual</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
