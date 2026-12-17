import React, { useCallback, useEffect, useState } from "react";
import {
  Canteen,
  MenuItem,
  OrderResponse,
  QueueCondition,
} from "@kantinq/shared";
import { ApiClient } from "./services/api";
import { Navbar, NavTab } from "./components/Navbar";
import { SellerNavbar } from "./components/SellerNavbar";
import { ProtectedSellerRoute } from "./components/ProtectedSellerRoute";
import { CustomerOrderingPage } from "./pages/CustomerOrderingPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { QueueMonitorPage } from "./pages/QueueMonitorPage";
import { SellerDashboardPage } from "./pages/SellerDashboardPage";
import { MenuManagementPage } from "./pages/MenuManagementPage";
import { SellerLoginPage } from "./pages/SellerLoginPage";
import { CanteenQrPage } from "./pages/CanteenQrPage";
import { MyOrdersPage } from "./pages/MyOrdersPage";
import { MOCK_MENUS } from "./components/MenuList";
import { useCart } from "./hooks/useCart";
import { useOrderHistory } from "./hooks/useOrderHistory";
import { useSellerAuth } from "./hooks/useSellerAuth";
import { logger } from "./utils/logger";
import {
  buildBrowserPath,
  isSellerPath,
  normalizeAppPath,
} from "./utils/routing";

export const App: React.FC = () => {
  const [appPath, setAppPath] = useState<string>(() =>
    normalizeAppPath(window.location.pathname)
  );
  const [activeTab, setActiveTab] = useState<NavTab>("order");
  const [canteen, setCanteen] = useState<Canteen | null>(null);
  const [menus, setMenus] = useState<MenuItem[]>(MOCK_MENUS);
  const [queueCondition, setQueueCondition] = useState<QueueCondition>(
    QueueCondition.SEPI
  );
  const [activePlacedOrder, setActivePlacedOrder] =
    useState<OrderResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const urlParams = new URLSearchParams(window.location.search);
  const canteenIdFromUrl = parseInt(urlParams.get("canteenId") || "1", 10);
  const canteenId = isNaN(canteenIdFromUrl) ? 1 : canteenIdFromUrl;

  const cartHook = useCart(canteenId);
  const { myOrders, saveOrder, clearHistory, updateOrders } = useOrderHistory();
  const { session, isAuthenticated, login, logout } = useSellerAuth();

  const navigateTo = useCallback((nextPath: string, nextTab?: NavTab) => {
    const normalized = normalizeAppPath(nextPath);
    const targetUrl = buildBrowserPath(normalized, window.location.search);
    if (window.location.pathname + window.location.search !== targetUrl) {
      window.history.pushState({}, "", targetUrl);
    }
    setAppPath(normalized);
    if (nextTab) {
      setActiveTab(nextTab);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setAppPath(normalizeAppPath(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (appPath === "/seller") {
      navigateTo(isAuthenticated ? "/seller/dashboard" : "/seller/login");
    } else if (appPath === "/seller/login" && isAuthenticated) {
      navigateTo("/seller/dashboard");
    }
  }, [appPath, isAuthenticated, navigateTo]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const c = await ApiClient.getCanteenById(canteenId);
      setCanteen(c);

      const m = await ApiClient.getMenu(canteenId);
      const freshMenus = m && m.length > 0 ? m : MOCK_MENUS;
      setMenus(freshMenus);
      cartHook.syncWithMenus(freshMenus);

      const q = await ApiClient.getQueue(canteenId);
      setQueueCondition(q.Condition);
    } catch (err) {
      logger.warn("Backend API tidak terdeteksi, beralih ke mock data KantinQ:", err);
      setCanteen({
        Id: canteenId,
        Name: "KantinQ Kampus (Demo)",
        Location: "Kantin Utama Gedung Kuliah Lt. 1",
        Description: "Sistem Pemesanan & Antrean Digital Kantin Kampus Berbasis QR Code.",
        IsActive: true,
        CreatedAt: new Date().toISOString(),
      });
      setMenus(MOCK_MENUS);
      setQueueCondition(QueueCondition.SEPI);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, [canteenId]);

  const handleRefreshMenus = async () => {
    if (!canteen) return;
    try {
      const m = await ApiClient.getMenu(canteen.Id);
      setMenus(m);
      cartHook.syncWithMenus(m);
    } catch (err) {
      logger.error("Gagal menyegarkan menu:", err);
    }
  };

  const handleOrderSuccess = (newOrder: OrderResponse) => {
    saveOrder(newOrder);
    setActivePlacedOrder(newOrder);
    setActiveTab("order");
  };

  if (loading && !canteen) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-slate-600 font-bold">Menghubungkan ke KantinQ...</p>
      </div>
    );
  }

  if (appPath === "/seller/login") {
    return (
      <SellerLoginPage
        canteenName={canteen?.Name || "Kantin Kampus"}
        onLogin={login}
        onLoginSuccess={() => navigateTo("/seller/dashboard")}
        onBackToBuyer={() => navigateTo("/", "order")}
      />
    );
  }

  if (isSellerPath(appPath)) {
    const sellerRoute =
      appPath === "/seller/menu" ? "/seller/menu" : "/seller/dashboard";
    return (
      <ProtectedSellerRoute
        isAuthenticated={isAuthenticated}
        onRedirectToLogin={() => navigateTo("/seller/login")}
      >
        <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
          <SellerNavbar
            currentPath={sellerRoute}
            canteenName={canteen?.Name || "Kantin Kampus"}
            sellerUsername={session?.username}
            onNavigate={(path) => navigateTo(path)}
            onOpenQueueMonitor={() => {
              setActivePlacedOrder(null);
              navigateTo("/", "queue");
            }}
            onLogout={() => {
              logout();
              navigateTo("/seller/login");
            }}
          />

          <main className="flex-1 pb-12">
            {canteen && sellerRoute === "/seller/dashboard" && (
              <SellerDashboardPage canteenId={canteen.Id} />
            )}
            {canteen && sellerRoute === "/seller/menu" && (
              <MenuManagementPage
                canteenId={canteen.Id}
                menus={menus}
                onRefreshMenus={handleRefreshMenus}
              />
            )}
          </main>

          <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
            <p className="font-semibold text-slate-700">
              KantinQ — Portal Pengelola Kantin
            </p>
          </footer>
        </div>
      </ProtectedSellerRoute>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Top Navbar (Buyer / Public) */}
      <Navbar
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== "order") {
            setActivePlacedOrder(null);
          }
        }}
        canteenName={canteen?.Name || "Kantin Kampus"}
        cartItemCount={cartHook.totalItemsCount}
      />

      {/* Main Content View */}
      <main className="flex-1 pb-12">
        {canteen && activeTab === "order" && (
          activePlacedOrder ? (
            <OrderConfirmationPage
              order={activePlacedOrder}
              onBackToMenu={() => setActivePlacedOrder(null)}
            />
          ) : (
            <CustomerOrderingPage
              canteen={canteen}
              menus={menus}
              queueCondition={queueCondition}
              onOrderSuccess={handleOrderSuccess}
              cart={cartHook.cart}
              cartQuantities={cartHook.cartQuantities}
              totalAmount={cartHook.totalAmount}
              totalItemsCount={cartHook.totalItemsCount}
              onAddToCart={cartHook.addToCart}
              onUpdateQuantity={cartHook.updateQuantity}
              onRemoveFromCart={cartHook.removeFromCart}
              onClearCart={cartHook.clearCart}
            />
          )
        )}

        {activeTab === "myorders" && (
          <MyOrdersPage
            orders={myOrders}
            onClearHistory={clearHistory}
            onUpdateOrders={updateOrders}
            onViewOrderDetail={(order) => {
              setActivePlacedOrder(order);
              setActiveTab("order");
            }}
          />
        )}

        {canteen && activeTab === "queue" && (
          <QueueMonitorPage canteenId={canteen.Id} />
        )}

        {canteen && activeTab === "canteen" && (
          <CanteenQrPage
            canteen={canteen}
            onCanteenUpdated={(updated) => setCanteen(updated)}
            onOpenCustomerView={() => {
              setActivePlacedOrder(null);
              setActiveTab("order");
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p className="font-semibold text-slate-700">
          KantinQ — Sistem Pemesanan & Antrean Digital Kantin Kampus
        </p>
        <div className="mt-1.5 flex items-center justify-center gap-3 text-[11px] text-slate-400">
          <span>Tugas Besar Rekayasa Perangkat Lunak (RPL)</span>
          <span>•</span>
          <a
            href={buildBrowserPath(
              isAuthenticated ? "/seller/dashboard" : "/seller/login",
              window.location.search
            )}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(
                isAuthenticated ? "/seller/dashboard" : "/seller/login"
              );
            }}
            className="text-slate-500 hover:text-orange-600 underline underline-offset-2 transition-colors"
          >
            Portal Penjual
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;
