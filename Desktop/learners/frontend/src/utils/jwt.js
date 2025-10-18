// src/utils/jwt.js

export function decodeJwtPayload(token) {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = parts[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");
    const json = atob(payload);
    return JSON.parse(json);
  } catch (e) {
    console.error("JWT decode failed:", e);
    return null;
  }
}
