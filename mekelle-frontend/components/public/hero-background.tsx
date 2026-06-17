// Layered white → gray → black hero backdrop (CSS gradients + film grain),
// inspired by the reference image. Pure CSS, no JS, theme-independent.

const NOISE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E";

export function HeroBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base vertical layers: light at top, fading through gray to near-black */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#f5f5f6_0%,#dcdcdf_16%,#9b9ba1_44%,#54545c_72%,#2a2a2e_100%)]" />

      {/* Soft glow near the top-center */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_45%_at_50%_12%,rgba(255,255,255,0.6),transparent_70%)]" />

      {/* Subtle film grain for texture */}
      <div
        className="absolute inset-0 opacity-[0.12] mix-blend-overlay"
        style={{ backgroundImage: `url("${NOISE}")`, backgroundSize: "180px 180px" }}
      />
    </div>
  );
}
