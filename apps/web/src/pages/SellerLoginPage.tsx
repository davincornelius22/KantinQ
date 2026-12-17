import React, { useState } from "react";
import { Store, Lock, User, AlertCircle, ArrowLeft } from "lucide-react";
import { LoginResult } from "../services/authService";

interface SellerLoginPageProps {
  canteenName: string;
  onLogin: (username: string, pin: string) => LoginResult;
  onLoginSuccess: () => void;
  onBackToBuyer: () => void;
}

export const SellerLoginPage: React.FC<SellerLoginPageProps> = ({
  canteenName,
  onLogin,
  onLoginSuccess,
  onBackToBuyer,
}) => {
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const result = onLogin(username, pin);
    if (!result.success) {
      setError(result.message || "Login gagal.");
      return;
    }
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-orange-600 text-white flex items-center justify-center shadow-md shadow-orange-600/20 mb-3">
            <Store className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Portal Penjual KantinQ
          </h1>
          <p className="text-sm text-slate-500 mt-1">{canteenName}</p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-700"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="seller-username"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              Username Penjual
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="seller-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username penjual"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="seller-pin"
              className="block text-sm font-semibold text-slate-700 mb-1.5"
            >
              PIN Penjual
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="seller-pin"
                type="password"
                autoComplete="current-password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Masukkan PIN"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
          >
            Masuk ke Dashboard Penjual
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col items-center gap-3">
          <p className="text-xs text-slate-400 text-center">
            Akses khusus pengelola kantin untuk mengelola pesanan dan menu.
          </p>
          <button
            type="button"
            onClick={onBackToBuyer}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Halaman Pembeli</span>
          </button>
        </div>
      </div>
    </div>
  );
};
