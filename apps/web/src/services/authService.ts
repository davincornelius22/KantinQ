import { logger } from "../utils/logger";

const SELLER_SESSION_KEY = "kantinq_seller_session";

// Demo credentials configurable via Vite env vars with safe local defaults for academic demo.
// NOTE: Real production enforcement requires server-side authentication middleware in apps/api.
export const DEMO_SELLER_USERNAME =
  (import.meta.env.VITE_SELLER_USERNAME as string | undefined)?.trim() || "penjual";
export const DEMO_SELLER_PIN =
  (import.meta.env.VITE_SELLER_PIN as string | undefined)?.trim() || "1234";

export interface SellerSession {
  username: string;
  loggedInAt: string;
}

export interface LoginResult {
  success: boolean;
  message?: string;
  session?: SellerSession;
}

export const authService = {
  getSession(): SellerSession | null {
    try {
      const raw = window.sessionStorage.getItem(SELLER_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<SellerSession>;
      if (typeof parsed.username === "string" && parsed.username.trim().length > 0) {
        return {
          username: parsed.username,
          loggedInAt: parsed.loggedInAt || new Date().toISOString(),
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return this.getSession() !== null;
  },

  login(username: string, pin: string): LoginResult {
    const trimmedUser = username.trim();
    const trimmedPin = pin.trim();

    if (!trimmedUser) {
      return { success: false, message: "Username penjual wajib diisi." };
    }
    if (!trimmedPin) {
      return { success: false, message: "PIN penjual wajib diisi." };
    }

    if (trimmedUser !== DEMO_SELLER_USERNAME || trimmedPin !== DEMO_SELLER_PIN) {
      logger.warn("Login penjual gagal: kredensial tidak valid", {
        username: trimmedUser,
      });
      return {
        success: false,
        message: "Username atau PIN penjual tidak valid.",
      };
    }

    const session: SellerSession = {
      username: trimmedUser,
      loggedInAt: new Date().toISOString(),
    };

    try {
      window.sessionStorage.setItem(SELLER_SESSION_KEY, JSON.stringify(session));
    } catch (err) {
      logger.warn("Gagal menyimpan sesi penjual ke sessionStorage", err);
    }

    logger.info("Login penjual berhasil", { username: trimmedUser });
    return { success: true, session };
  },

  logout(): void {
    const current = this.getSession();
    try {
      window.sessionStorage.removeItem(SELLER_SESSION_KEY);
    } catch {
      // ignore storage errors on logout
    }
    if (current) {
      logger.info("Logout penjual", { username: current.username });
    }
  },
};
