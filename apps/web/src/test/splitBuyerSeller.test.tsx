import React from "react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Navbar } from "../components/Navbar";
import { App } from "../App";
import { ApiClient } from "../services/api";
import {
  DEMO_SELLER_PIN,
  DEMO_SELLER_USERNAME,
} from "../services/authService";
import { QueueCondition } from "@kantinq/shared";

describe("Split Buyer & Seller Interfaces", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.history.pushState({}, "", "/");
    vi.restoreAllMocks();

    vi.spyOn(ApiClient, "getCanteenById").mockResolvedValue({
      Id: 1,
      Name: "Kantin Barokah",
      Location: "Gedung A",
      Description: "Kantin Kampus",
      IsActive: true,
      CreatedAt: new Date().toISOString(),
    });
    vi.spyOn(ApiClient, "getMenu").mockResolvedValue([]);
    vi.spyOn(ApiClient, "getQueue").mockResolvedValue({
      CanteenId: 1,
      CanteenName: "Kantin Barokah",
      Condition: QueueCondition.SEPI,
      ActiveCount: 0,
      WaitingCount: 0,
      ProcessingCount: 0,
      ReadyCount: 0,
      QueueList: [],
    });
    vi.spyOn(ApiClient, "getDashboard").mockResolvedValue({
      TotalOrdersToday: 0,
      WaitingOrders: 0,
      ProcessingOrders: 0,
      ReadyOrders: 0,
      CompletedOrders: 0,
      TotalRevenueToday: 0,
      QueueCondition: QueueCondition.SEPI,
      ActiveOrders: [],
    });
  });

  it("Buyer Navbar does NOT render Seller Dashboard or Menu Management tabs and renders Portal Penjual entry", () => {
    const handleOpenSellerPortal = vi.fn();
    render(
      <Navbar
        activeTab="order"
        onTabChange={vi.fn()}
        canteenName="Kantin Barokah"
        cartItemCount={0}
        sellerPortalHref="/seller/login"
        onOpenSellerPortal={handleOpenSellerPortal}
      />
    );

    expect(screen.getByText("Pesan Menu")).toBeInTheDocument();
    expect(screen.getByText("Pesanan Saya")).toBeInTheDocument();
    expect(screen.getByText("Pantau Antrean")).toBeInTheDocument();
    expect(screen.getByText("QR Kantin")).toBeInTheDocument();

    const portalLink = screen.getByRole("link", { name: /Portal Penjual/i });
    expect(portalLink).toBeInTheDocument();
    expect(portalLink).toHaveAttribute("href", "/seller/login");
    fireEvent.click(portalLink);
    expect(handleOpenSellerPortal).toHaveBeenCalledTimes(1);

    expect(screen.queryByText("Dashboard Penjual")).not.toBeInTheDocument();
    expect(screen.queryByText("Kelola Menu")).not.toBeInTheDocument();
    expect(screen.queryByText("Manajemen Menu")).not.toBeInTheDocument();
  });

  it("Buyer home renders Portal Penjual entry in navbar and navigates to Seller Login", async () => {
    render(<App />);

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /Portal Penjual/i })
      ).toBeInTheDocument();
    });
    expect(screen.queryByText("Dashboard Penjual")).not.toBeInTheDocument();
    expect(screen.queryByText("Kelola Menu")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("link", { name: /Portal Penjual/i }));

    await waitFor(() => {
      expect(screen.getByText("Portal Penjual KantinQ")).toBeInTheDocument();
    });
  });

  it("Unauthenticated access to /seller/dashboard redirects to /seller/login", async () => {
    window.history.pushState({}, "", "/seller/dashboard");
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Portal Penjual KantinQ")).toBeInTheDocument();
    });
    expect(
      screen.getByRole("button", { name: /Masuk ke Dashboard Penjual/i })
    ).toBeInTheDocument();
  });

  it("Invalid seller login shows error message and blocks access", async () => {
    window.history.pushState({}, "", "/seller/login");
    render(<App />);

    await waitFor(() => {
      expect(screen.getByLabelText("Username Penjual")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("Username Penjual"), {
      target: { value: "salah" },
    });
    fireEvent.change(screen.getByLabelText("PIN Penjual"), {
      target: { value: "0000" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Masuk ke Dashboard Penjual/i })
    );

    expect(
      screen.getByText("Username atau PIN penjual tidak valid.")
    ).toBeInTheDocument();
    expect(screen.queryByText("Dashboard Pesanan")).not.toBeInTheDocument();
  });

  it("Valid seller login grants access to Seller Layout and Logout clears session", async () => {
    window.history.pushState({}, "", "/seller/login");
    render(<App />);

    await waitFor(() => {
      expect(screen.getByLabelText("Username Penjual")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText("Username Penjual"), {
      target: { value: DEMO_SELLER_USERNAME },
    });
    fireEvent.change(screen.getByLabelText("PIN Penjual"), {
      target: { value: DEMO_SELLER_PIN },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Masuk ke Dashboard Penjual/i })
    );

    await waitFor(() => {
      expect(screen.getByText("Dashboard Pesanan")).toBeInTheDocument();
    });
    expect(screen.getByText("Manajemen Menu")).toBeInTheDocument();
    expect(screen.getByText("Lihat Pantau Antrean")).toBeInTheDocument();
    expect(screen.getByText("Logout")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Logout/i }));

    await waitFor(() => {
      expect(screen.getByText("Portal Penjual KantinQ")).toBeInTheDocument();
    });
    expect(window.sessionStorage.getItem("kantinq_seller_session")).toBeNull();
  });
});
