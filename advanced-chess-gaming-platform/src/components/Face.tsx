"use client";
import { useId } from "react";
import type { FaceSpec } from "@/lib/bots";

export function Face({ spec, size = 64, rounded = true }: { spec: FaceSpec; size?: number; rounded?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const { skin, hair, hairStyle, beard = "none", glasses, mouth, bg, extra, eyes } = spec;
  const eyeCol = eyes ?? "#2a2a33";
  const alien = extra === "alien";
  const robot = extra === "robot";
  const cat = extra === "cat";
  const shirt = extra === "priest" ? "#17171c" : extra === "tie" ? "#27324a" : extra === "scarf" ? "#e85d75" : "#33415c";

  const hairBack =
    hairStyle === "long" ? <path d="M25 42 Q20 12 50 13 Q80 12 75 42 L80 84 Q50 90 20 84 Z" fill={hair} /> : null;

  const hairFront = (() => {
    switch (hairStyle) {
      case "short":
      case "side":
      case "grey":
      case "cap":
        return <path d="M27 42 Q22 14 50 15 Q78 14 73 42 Q69 27 52 26 Q36 27 27 42Z" fill={hair} />;
      case "bun":
        return (
          <>
            <circle cx="50" cy="12" r="8" fill={hair} />
            <path d="M27 42 Q22 15 50 16 Q78 15 73 42 Q69 27 52 26 Q36 27 27 42Z" fill={hair} />
          </>
        );
      case "long":
        return <path d="M27 40 Q25 16 50 16 Q75 16 73 40 Q66 26 50 28 Q36 28 27 40Z" fill={hair} />;
      case "spiky":
        return <path d="M26 42 L26 22 L35 28 L38 12 L46 24 L52 8 L58 24 L66 12 L68 28 L75 22 L74 42 Q68 28 50 28 Q32 28 26 42Z" fill={hair} />;
      case "curly":
        return (
          <g fill={hair}>
            {[30, 38, 46, 54, 62, 70].map((x, i) => (
              <circle key={x} cx={x} cy={i % 2 ? 20 : 24} r="9" />
            ))}
            <circle cx="28" cy="34" r="7" />
            <circle cx="72" cy="34" r="7" />
          </g>
        );
      case "mohawk":
        return <path d="M44 28 L46 4 L54 4 L56 28Z" fill={hair} />;
      default:
        return null;
    }
  })();

  const mouthEl = (() => {
    switch (mouth) {
      case "smile":
        return <path d="M41 62 Q50 70 59 62" stroke="#7a2e2e" strokeWidth="2.4" fill="none" strokeLinecap="round" />;
      case "grin":
        return (
          <>
            <path d="M39 60 Q50 76 61 60Z" fill="#5a1f24" />
            <path d="M41 61 Q50 65 59 61 L58 63 Q50 67 42 63Z" fill="#fff" />
          </>
        );
      case "open":
        return <ellipse cx="50" cy="65" rx="5" ry="6" fill="#4a1a22" />;
      case "tongue":
        return (
          <>
            <path d="M40 61 Q50 71 60 61Z" fill="#5a1f24" />
            <ellipse cx="53" cy="67" rx="4" ry="4.5" fill="#ff7b9c" />
          </>
        );
      case "smirk":
        return <path d="M42 64 Q52 67 59 59" stroke="#7a2e2e" strokeWidth="2.4" fill="none" strokeLinecap="round" />;
      default:
        return <path d="M43 63 L57 63" stroke="#7a2e2e" strokeWidth="2.4" strokeLinecap="round" />;
    }
  })();

  const beardEl = (() => {
    const col = hair;
    switch (beard) {
      case "full":
        return <path d="M29 50 Q29 82 50 82 Q71 82 71 50 Q64 66 50 66 Q36 66 29 50Z" fill={col} />;
      case "stubble":
        return <path d="M29 52 Q30 80 50 81 Q70 80 71 52 Q64 66 50 66 Q36 66 29 52Z" fill={col} opacity="0.28" />;
      case "goatee":
        return <ellipse cx="50" cy="75" rx="7" ry="6" fill={col} />;
      case "mustache":
        return <path d="M38 58 Q44 55 50 58 Q56 55 62 58 Q56 62 50 60 Q44 62 38 58Z" fill={col} />;
      default:
        return null;
    }
  })();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      style={{ borderRadius: rounded ? "22%" : 0, display: "block", flexShrink: 0 }}
      role="img"
    >
      <defs>
        <linearGradient id={`bg${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg[0]} />
          <stop offset="1" stopColor={bg[1]} />
        </linearGradient>
        <radialGradient id={`sh${uid}`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#000" stopOpacity="0.12" />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#bg${uid})`} />
      <circle cx="80" cy="18" r="18" fill="#fff" opacity="0.12" />
      {hairBack}
      {/* ciało */}
      <path d="M12 100 Q14 76 38 74 L62 74 Q86 76 88 100Z" fill={shirt} />
      {extra === "priest" && <path d="M44 74 L56 74 L55 82 L45 82Z" fill="#fff" />}
      {extra === "tie" && <path d="M47 76 L53 76 L55 92 L50 98 L45 92Z" fill="#c0392b" />}
      {extra === "bow" && <path d="M42 78 L50 82 L58 78 L58 86 L50 82 L42 86Z" fill="#e74c3c" />}
      {extra === "scarf" && <path d="M30 76 Q50 90 70 76 L72 84 Q50 98 28 84Z" fill="#ffd166" />}
      {extra === "headphones" && null}
      <rect x="42" y="64" width="16" height="14" fill={skin} />
      <rect x="42" y="64" width="16" height="14" fill="#000" opacity="0.1" />
      {/* uszy */}
      {cat ? null : (
        <>
          <circle cx="28" cy="48" r="4.5" fill={skin} />
          <circle cx="72" cy="48" r="4.5" fill={skin} />
        </>
      )}
      {cat && (
        <>
          <path d="M26 34 L30 8 L46 24Z" fill={skin} />
          <path d="M74 34 L70 8 L54 24Z" fill={skin} />
          <path d="M31 28 L32 15 L40 24Z" fill="#ffb3c1" />
          <path d="M69 28 L68 15 L60 24Z" fill="#ffb3c1" />
        </>
      )}
      {alien && (
        <>
          <path d="M36 26 Q30 8 24 8" stroke={skin} strokeWidth="2.5" fill="none" />
          <circle cx="24" cy="8" r="3.5" fill="#d9ff7a" />
          <path d="M64 26 Q70 8 76 8" stroke={skin} strokeWidth="2.5" fill="none" />
          <circle cx="76" cy="8" r="3.5" fill="#d9ff7a" />
        </>
      )}
      {robot && (
        <>
          <rect x="48.5" y="4" width="3" height="12" fill="#9fb4c7" />
          <circle cx="50" cy="4" r="4" fill={eyeCol} />
        </>
      )}
      <ellipse cx="50" cy="46" rx="22" ry="26" fill={skin} />
      <ellipse cx="50" cy="46" rx="22" ry="26" fill={`url(#sh${uid})`} />
      {beardEl}
      {hairFront}
      {hairStyle === "cap" && <path d="M26 34 Q50 6 74 34Z" fill="#c0392b" />}
      {/* oczy */}
      {robot ? (
        <rect x="31" y="38" width="38" height="11" rx="5" fill="#0b1520" />
      ) : null}
      {robot ? (
        <>
          <circle cx="41" cy="43.5" r="3.5" fill={eyeCol} />
          <circle cx="59" cy="43.5" r="3.5" fill={eyeCol} />
        </>
      ) : alien ? (
        <>
          <ellipse cx="40" cy="45" rx="7.5" ry="10" fill={eyeCol} transform="rotate(-18 40 45)" />
          <ellipse cx="60" cy="45" rx="7.5" ry="10" fill={eyeCol} transform="rotate(18 60 45)" />
          <circle cx="38" cy="42" r="2" fill="#fff" opacity="0.8" />
          <circle cx="58" cy="42" r="2" fill="#fff" opacity="0.8" />
        </>
      ) : (
        <>
          <ellipse cx="40" cy="45" rx="5" ry={cat ? 5.5 : 4.6} fill="#fff" />
          <ellipse cx="60" cy="45" rx="5" ry={cat ? 5.5 : 4.6} fill="#fff" />
          <circle cx="40.8" cy="45.5" r={cat ? 3.4 : 2.6} fill={eyeCol} />
          <circle cx="60.8" cy="45.5" r={cat ? 3.4 : 2.6} fill={eyeCol} />
          <circle cx="41.6" cy="44.4" r="0.9" fill="#fff" />
          <circle cx="61.6" cy="44.4" r="0.9" fill="#fff" />
          <path d="M34 38 Q40 35 46 38" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M54 38 Q60 35 66 38" stroke={hair} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* nos */}
      {cat ? (
        <path d="M47 53 L53 53 L50 57Z" fill="#ff8fa3" />
      ) : alien ? (
        <path d="M49 54 L51 54" stroke="#3d7a3d" strokeWidth="1.5" />
      ) : (
        <path d="M50 46 Q47 55 50 56 Q53 56 52 54" stroke="#000" strokeOpacity="0.25" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      )}
      {cat && (
        <g stroke="#555" strokeWidth="0.8">
          <path d="M30 56 L10 52M30 59 L10 60M70 56 L90 52M70 59 L90 60" />
        </g>
      )}
      {mouthEl}
      {glasses && (
        <g stroke="#1b1b1b" strokeWidth="2" fill="rgba(180,220,255,0.18)">
          <circle cx="40" cy="45" r="8" />
          <circle cx="60" cy="45" r="8" />
          <path d="M48 45 L52 45" />
        </g>
      )}
      {extra === "headphones" && (
        <>
          <path d="M26 46 Q26 14 50 14 Q74 14 74 46" stroke="#22252e" strokeWidth="4" fill="none" />
          <rect x="21" y="42" width="9" height="16" rx="4" fill="#ef4444" />
          <rect x="70" y="42" width="9" height="16" rx="4" fill="#ef4444" />
        </>
      )}
      {extra === "crown" && <path d="M34 22 L38 8 L44 18 L50 5 L56 18 L62 8 L66 22Z" fill="#fbbf24" stroke="#b7791f" strokeWidth="1" />}
      {extra === "helmet" && (
        <>
          <path d="M24 38 Q26 8 50 8 Q74 8 76 38Z" fill="#d1d5db" stroke="#6b7280" strokeWidth="1.5" />
          <rect x="22" y="36" width="56" height="5" rx="2" fill="#9ca3af" />
          <rect x="48" y="8" width="4" height="26" fill="#9ca3af" />
        </>
      )}
      {extra === "hat" && (
        <>
          <path d="M26 30 Q50 6 74 30Z" fill="#6b4f2a" />
          <rect x="22" y="28" width="56" height="5" rx="2.5" fill="#4a371d" />
        </>
      )}
      {extra === "cake" && (
        <g>
          <rect x="31" y="9" width="38" height="9" rx="3" fill="#ff7bac" />
          <rect x="35" y="1" width="30" height="9" rx="3" fill="#fff1c9" />
          <rect x="49" y="-4" width="2.5" height="6" fill="#4cc9f0" />
          <circle cx="50" cy="-5" r="1.8" fill="#ffbe0b" />
          <circle cx="40" cy="13" r="1.5" fill="#fff" />
          <circle cx="58" cy="13" r="1.5" fill="#fff" />
        </g>
      )}
      <rect width="100" height="100" fill="none" stroke="#fff" strokeOpacity="0.12" />
    </svg>
  );
}
