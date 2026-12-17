import React, { useEffect } from "react";

interface ProtectedSellerRouteProps {
  isAuthenticated: boolean;
  onRedirectToLogin: () => void;
  children: React.ReactNode;
}

export const ProtectedSellerRoute: React.FC<ProtectedSellerRouteProps> = ({
  isAuthenticated,
  onRedirectToLogin,
  children,
}) => {
  useEffect(() => {
    if (!isAuthenticated) {
      onRedirectToLogin();
    }
  }, [isAuthenticated, onRedirectToLogin]);

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
};
