// Small line icons as React components, so we don't need an icon library.
const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export const SearchIcon = (props) => (
  <svg {...base} {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);

export const HeartIcon = ({ filled, ...props }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"} {...props}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </svg>
);

export const BagIcon = (props) => (
  <svg {...base} {...props}>
    <path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const UserIcon = (props) => (
  <svg {...base} {...props}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
);

export const FilterIcon = (props) => (
  <svg {...base} {...props}><path d="M4 6h16M7 12h10M10 18h4" /></svg>
);

export const CloseIcon = (props) => (
  <svg {...base} {...props}><path d="M6 6l12 12M18 6 6 18" /></svg>
);

export const ShieldIcon = (props) => (
  <svg {...base} {...props}><path d="M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
);

export const ReceiptIcon = (props) => (
  <svg {...base} {...props}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" /><path d="M9 8h6M9 12h6" /></svg>
);

export const TruckIcon = (props) => (
  <svg {...base} {...props}><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>
);

export const ReturnIcon = (props) => (
  <svg {...base} {...props}><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></svg>
);

export const EyeIcon = (props) => (
  <svg {...base} {...props}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);

export const EyeOffIcon = (props) => (
  <svg {...base} {...props}><path d="M3 3l18 18" /><path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></svg>
);

export const ChevronDownIcon = (props) => (
  <svg {...base} {...props}><path d="m6 9 6 6 6-6" /></svg>
);

export const LogoMark = (props) => (
  <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true" {...props}>
    <defs>
      <linearGradient id="logo-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F3D88E" />
        <stop offset="1" stopColor="#B98A2E" />
      </linearGradient>
    </defs>
    <path d="M16 3 27 12 16 29 5 12Z" fill="url(#logo-gold)" />
    <path d="M5 12h22M16 3l-4 9 4 17 4-17-4-9" fill="none" stroke="#0F4C4A" strokeWidth="1.2" opacity="0.55" />
  </svg>
);
