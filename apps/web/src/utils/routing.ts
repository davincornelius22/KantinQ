/**
 * Lightweight path helpers that respect Vite's BASE_URL (e.g. "/kantinq/" or "/").
 */
export function getBasePrefix(): string {
  const rawBase = import.meta.env.BASE_URL || "/";
  if (rawBase === "/") return "";
  return rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;
}

export function normalizeAppPath(pathname: string): string {
  const basePrefix = getBasePrefix();
  let path = pathname || "/";
  if (basePrefix && path.startsWith(basePrefix)) {
    path = path.slice(basePrefix.length) || "/";
  }
  if (!path.startsWith("/")) {
    path = `/${path}`;
  }
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path;
}

export function buildBrowserPath(appPath: string, search = ""): string {
  const basePrefix = getBasePrefix();
  const normalized = appPath.startsWith("/") ? appPath : `/${appPath}`;
  const fullPath = `${basePrefix}${normalized}` || "/";
  return `${fullPath}${search}`;
}

export function isSellerPath(appPath: string): boolean {
  return appPath === "/seller" || appPath.startsWith("/seller/");
}
