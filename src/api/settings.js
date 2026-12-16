import { API_BASE_URL } from '../config';

const BASE = `${API_BASE_URL}/api/dashboard/settings`;

export const getInhousePricingSettings = async (search = "") => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  const res = await fetch(`${BASE}/inhouse-pricing/?${params}`);
  if (!res.ok) throw new Error("Failed to load in-house pricing settings");
  return res.json();
};

export const updateInhousePricingSettings = async (payload) => {
  const res = await fetch(`${BASE}/inhouse-pricing/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to save pricing settings");
  }
  return res.json();
};

export const updatePractitionerPricing = async (practitionerId, payload) => {
  const res = await fetch(`${BASE}/practitioner/${practitionerId}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "Failed to update practitioner pricing");
  }
  return res.json();
};

const PKG_BASE = `${API_BASE_URL}/api/dashboard/packages`;

export const getAdminPackages = async (paramsObj = {}) => {
  const params = new URLSearchParams();
  if (paramsObj.scope) params.append("scope", paramsObj.scope);
  if (paramsObj.nutritionist_id) params.append("nutritionist_id", paramsObj.nutritionist_id);
  const res = await fetch(`${PKG_BASE}/?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load packages");
  return res.json();
};

export const createAdminPackage = async (payload) => {
  const res = await fetch(`${PKG_BASE}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed to create package");
  return data;
};

export const updateAdminPackage = async (id, payload) => {
  const res = await fetch(`${PKG_BASE}/${id}/`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed to update package");
  return data;
};

export const deleteAdminPackage = async (id) => {
  const res = await fetch(`${PKG_BASE}/${id}/`, { method: "DELETE" });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Failed to delete package");
  return data;
};
