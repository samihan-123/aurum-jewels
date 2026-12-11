import { useId } from "react";
import { METAL_COLORS } from "../utils/format";

/**
 * Draws a jewellery illustration in SVG, coloured by metal.
 * Used when a product has no real photo yet. When you add real photos
 * (Cloudinary in Milestone 5), ProductImage shows those instead.
 */
function JewelArt({ category, metal, name = "" }) {
  // useId gives each SVG its own gradient ids, so many on one page don't clash
  const uid = useId().replace(/:/g, "");
  const metalId = `m-${uid}`;
  const gemId = `g-${uid}`;
  const [light, mid, dark] = METAL_COLORS[metal] || METAL_COLORS.GOLD;

  // Pick a stone from the product name
  const lower = name.toLowerCase();
  const gem = lower.includes("diamond")
    ? ["#FFFFFF", "#CFE6F5", "#8DB7D3"]
    : lower.includes("temple") || lower.includes("jhumka")
    ? ["#F7A1A8", "#C3283A", "#7A1020"]
    : null;
  const pearls = lower.includes("pearl");

  const metalStroke = `url(#${metalId})`;

  return (
    <svg viewBox="0 0 200 200" className="jewel-art" role="img" aria-label={name}>
      <defs>
        <linearGradient id={metalId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.5" stopColor={mid} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        {gem && (
          <linearGradient id={gemId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={gem[0]} />
            <stop offset="0.55" stopColor={gem[1]} />
            <stop offset="1" stopColor={gem[2]} />
          </linearGradient>
        )}
      </defs>

      {/* soft shadow on the "table" */}
      <ellipse cx="100" cy="172" rx="58" ry="7" fill="#000" opacity="0.07" />

      {category === "RINGS" && (
        <g>
          <ellipse cx="100" cy="118" rx="46" ry="44" fill="none" stroke={metalStroke} strokeWidth="11" />
          <ellipse cx="100" cy="118" rx="46" ry="44" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" transform="translate(-3 -3)" />
          {gem ? (
            <g>
              <path d="M84 74h32l-16 20Z" fill={`url(#${gemId})`} />
              <path d="M88 64h24l4 10H84Z" fill={`url(#${gemId})`} />
              <path d="M88 64h24l4 10H84Z" fill="#fff" opacity="0.35" />
              <path d="M90 74h-6l6-10M110 74h6l-6-10" stroke={dark} strokeWidth="2" fill="none" />
            </g>
          ) : (
            <rect x="84" y="68" width="32" height="10" rx="5" fill={metalStroke} />
          )}
        </g>
      )}

      {category === "NECKLACES" && (
        <g>
          <path d="M38 38 C 44 120, 156 120, 162 38" fill="none" stroke={metalStroke} strokeWidth={pearls ? 0 : 4} />
          {pearls &&
            Array.from({ length: 15 }).map((_, i) => {
              // place pearls along the curve
              const t = i / 14;
              const x = (1 - t) ** 3 * 38 + 3 * (1 - t) ** 2 * t * 44 + 3 * (1 - t) * t ** 2 * 156 + t ** 3 * 162;
              const y = (1 - t) ** 3 * 38 + 3 * (1 - t) ** 2 * t * 120 + 3 * (1 - t) * t ** 2 * 120 + t ** 3 * 38;
              return <circle key={i} cx={x} cy={y} r="7" fill="#FBF8F2" stroke="#D9CFC0" strokeWidth="1.2" />;
            })}
          {!pearls && (
            <g>
              <path d="M100 99 L 88 116 L 100 150 L 112 116 Z" fill={metalStroke} />
              {gem && <circle cx="100" cy="120" r="8" fill={`url(#${gemId})`} />}
              {gem && (
                <g>
                  <circle cx="74" cy="92" r="5" fill={metalStroke} />
                  <circle cx="126" cy="92" r="5" fill={metalStroke} />
                </g>
              )}
            </g>
          )}
        </g>
      )}

      {category === "EARRINGS" &&
        [64, 136].map((cx) => (
          <g key={cx}>
            <path d={`M${cx} 40 a8 8 0 1 1 0 16`} fill="none" stroke={metalStroke} strokeWidth="3" />
            {gem ? (
              <g>
                <circle cx={cx} cy="70" r="8" fill={`url(#${gemId})`} stroke={metalStroke} strokeWidth="3" />
                <path d={`M${cx - 22} 118 Q ${cx} 66 ${cx + 22} 118 Z`} fill={metalStroke} />
                {[-16, -8, 0, 8, 16].map((dx) => (
                  <circle key={dx} cx={cx + dx} cy="126" r="3.2" fill={metalStroke} />
                ))}
              </g>
            ) : lower.includes("hoop") ? (
              <circle cx={cx} cy="98" r="30" fill="none" stroke={metalStroke} strokeWidth="6" />
            ) : (
              <circle cx={cx} cy="78" r="14" fill={metalStroke} />
            )}
          </g>
        ))}

      {category === "BANGLES" && (
        <g>
          <ellipse cx="100" cy="122" rx="64" ry="24" fill="none" stroke={metalStroke} strokeWidth="12" />
          <ellipse cx="100" cy="96" rx="64" ry="24" fill="none" stroke={metalStroke} strokeWidth="12" />
          <ellipse cx="100" cy="96" rx="64" ry="24" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="2" transform="translate(0 -4)" />
        </g>
      )}
    </svg>
  );
}

export default JewelArt;
