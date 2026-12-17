import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  authService,
  DEMO_SELLER_PIN,
  DEMO_SELLER_USERNAME,
} from "../services/authService";
import { logger } from "../utils/logger";

describe("authService (Seller Auth)", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it("rejects empty username or PIN", () => {
    expect(authService.login("", DEMO_SELLER_PIN)).toEqual({
      success: false,
      message: "Username penjual wajib diisi.",
    });
    expect(authService.login(DEMO_SELLER_USERNAME, "")).toEqual({
      success: false,
      message: "PIN penjual wajib diisi.",
    });
    expect(authService.isAuthenticated()).toBe(false);
  });

  it("rejects invalid credentials and never logs plaintext PIN", () => {
    const warnSpy = vi.spyOn(logger, "warn").mockImplementation(() => {});
    const secretPin = "998877";

    const result = authService.login("penjual_salah", secretPin);

    expect(result.success).toBe(false);
    expect(result.message).toBe("Username atau PIN penjual tidak valid.");
    expect(authService.isAuthenticated()).toBe(false);

    const loggedText = JSON.stringify(warnSpy.mock.calls);
    expect(loggedText).not.toContain(secretPin);
  });

  it("persists session on valid login and clears on logout", () => {
    const infoSpy = vi.spyOn(logger, "info").mockImplementation(() => {});

    const result = authService.login(DEMO_SELLER_USERNAME, DEMO_SELLER_PIN);

    expect(result.success).toBe(true);
    expect(authService.isAuthenticated()).toBe(true);
    expect(authService.getSession()?.username).toBe(DEMO_SELLER_USERNAME);

    const loggedText = JSON.stringify(infoSpy.mock.calls);
    expect(loggedText).not.toContain(DEMO_SELLER_PIN);

    authService.logout();
    expect(authService.isAuthenticated()).toBe(false);
    expect(authService.getSession()).toBeNull();
  });
});
