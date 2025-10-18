// src/utils/auth.js
const KEY = "lms_token";

export function getToken() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(KEY, token);
  } catch {
    // ignore
  }
}

export function removeToken() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
