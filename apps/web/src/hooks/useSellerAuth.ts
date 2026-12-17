import { useCallback, useState } from "react";
import { authService, LoginResult, SellerSession } from "../services/authService";

export function useSellerAuth() {
  const [session, setSession] = useState<SellerSession | null>(() =>
    authService.getSession()
  );

  const login = useCallback((username: string, pin: string): LoginResult => {
    const result = authService.login(username, pin);
    if (result.success && result.session) {
      setSession(result.session);
    }
    return result;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
  }, []);

  return {
    session,
    isAuthenticated: session !== null,
    login,
    logout,
  };
}
