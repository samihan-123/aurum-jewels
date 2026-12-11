import axios from "axios";

export const TOKEN_KEY = "aurum-token";

// Read/write the login token in the browser's storage.
// try/catch because storage can be blocked (e.g. some private-browsing modes).
export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
export const saveToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "http://localhost:8080") + "/api",
});

// INTERCEPTOR: runs before EVERY request. If we have a token, attach it:
//   Authorization: Bearer eyJhbGciOi...
// so the backend's JwtAuthFilter knows who is asking.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---------- Products and rates ----------
export const getProducts = (params) => api.get("/products", { params }).then((res) => res.data);
export const getProduct = (id) => api.get(`/products/${id}`).then((res) => res.data);
export const getRates = () => api.get("/rates").then((res) => res.data);

// ---------- Auth ----------
export const registerUser = (data) => api.post("/auth/register", data).then((res) => res.data);
export const loginUser = (data) => api.post("/auth/login", data).then((res) => res.data);
export const getMe = () => api.get("/auth/me").then((res) => res.data);

// ---------- Bag (cart) ----------
// Every cart call returns the whole bag: { items, itemCount, total }
export const getCart = () => api.get("/cart").then((res) => res.data);
export const addCartItem = (productId, quantity = 1) =>
  api.post("/cart/items", { productId, quantity }).then((res) => res.data);
export const updateCartItem = (itemId, quantity) =>
  api.put(`/cart/items/${itemId}`, { quantity }).then((res) => res.data);
export const removeCartItem = (itemId) => api.delete(`/cart/items/${itemId}`).then((res) => res.data);

// ---------- Wishlist ----------
// Every wishlist call returns the saved products
export const getWishlist = () => api.get("/wishlist").then((res) => res.data);
export const addWishlistItem = (productId) => api.post(`/wishlist/${productId}`).then((res) => res.data);
export const removeWishlistItem = (productId) => api.delete(`/wishlist/${productId}`).then((res) => res.data);

// ---------- Checkout and orders ----------
export const getPaymentMode = () => api.get("/orders/payment-mode").then((res) => res.data.mode);
export const checkout = (address) => api.post("/orders/checkout", address).then((res) => res.data);
export const verifyPayment = (orderId, data) => api.post(`/orders/${orderId}/verify`, data).then((res) => res.data);
export const demoPay = (orderId) => api.post(`/orders/${orderId}/demo-pay`).then((res) => res.data);
export const getMyOrders = () => api.get("/orders").then((res) => res.data);
export const getOrder = (orderId) => api.get(`/orders/${orderId}`).then((res) => res.data);

// ---------- Admin (needs an ADMIN token) ----------
export const getAdminStats = () => api.get("/admin/stats").then((res) => res.data);
export const getAdminOrders = (status) =>
  api.get("/admin/orders", { params: status ? { status } : {} }).then((res) => res.data);
export const updateOrderStatus = (orderId, status) =>
  api.put(`/admin/orders/${orderId}/status`, { status }).then((res) => res.data);
export const createProduct = (data) => api.post("/products", data).then((res) => res.data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then((res) => res.data);
export const deleteProduct = (id) => api.delete(`/products/${id}`);
export const updateRate = (id, ratePerGram) => api.put(`/rates/${id}`, { ratePerGram }).then((res) => res.data);

/**
 * Turns an axios error into something a form can show:
 *   { message: "Wrong email or password.", fields: { email: "Enter a valid email address" } }
 */
export const readError = (error) => {
  if (!error.response) {
    return { message: "Can't reach the store server. Check that the backend is running on port 8080.", fields: {} };
  }
  const data = error.response.data || {};
  return { message: data.message || "Something went wrong. Try again.", fields: data.errors || {} };
};

export default api;
