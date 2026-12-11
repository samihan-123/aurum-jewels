// 125000 -> "₹1,25,000"
export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

// "WHITE_GOLD" -> "White Gold"
export const toLabel = (value) =>
  value
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");

// 3.200 -> "3.2 g"
export const formatWeight = (grams) => `${Number(grams)} g`;

// "22K Gold, 3.2 g"
export const specLine = (product) =>
  `${product.purity} ${toLabel(product.metal)}, ${formatWeight(product.weightGrams)}`;

// Must match the Java enums in the backend
export const CATEGORIES = ["RINGS", "NECKLACES", "EARRINGS", "BANGLES"];
export const METALS = ["GOLD", "WHITE_GOLD", "ROSE_GOLD", "SILVER"];

// Colours used to draw each metal (light, mid, dark)
export const METAL_COLORS = {
  GOLD: ["#F6DC8B", "#D4A537", "#94650F"],
  WHITE_GOLD: ["#FFFFFF", "#D5DAE0", "#8E97A3"],
  ROSE_GOLD: ["#F8D6C8", "#DC9A84", "#9F5C47"],
  SILVER: ["#F5F7F9", "#C4CAD2", "#7D8691"],
};

// "2026-12-11T09:30:00" -> "11 Dec 2026, 9:30 am"
export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit",
      })
    : "";

export const ORDER_STATUS_LABELS = {
  PENDING_PAYMENT: "Payment pending",
  PAID: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];
