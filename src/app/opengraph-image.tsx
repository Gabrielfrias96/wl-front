import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Wishlist Navideña — Compartí tu lista de regalos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at top, #18452e 0%, #091e14 70%)",
          color: "#f8fafc",
          padding: 60,
          fontFamily: "sans-serif",
          border: "12px solid rgba(250, 204, 21, 0.35)",
        }}
      >
        <div
          style={{
            width: 132,
            height: 132,
            borderRadius: 32,
            background: "linear-gradient(135deg, #f43f7e 0%, #be185d 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 28,
            boxShadow: "0 18px 44px rgba(244, 63, 126, 0.45)",
          }}
        >
          <svg
            width="86"
            height="86"
            viewBox="0 0 128 128"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M64 40C56 26 39 24 38 35C37 43 49 44 64 44"
              fill="#ffffff"
            />
            <path
              d="M64 40C72 26 89 24 90 35C91 43 79 44 64 44"
              fill="#ffffff"
            />
            <rect x="24" y="44" width="33" height="18" rx="6" fill="#ffffff" />
            <rect x="71" y="44" width="33" height="18" rx="6" fill="#ffffff" />
            <rect x="30" y="67" width="27" height="37" rx="6" fill="#ffffff" />
            <rect x="71" y="67" width="27" height="37" rx="6" fill="#ffffff" />
          </svg>
        </div>

        <div
          style={{
            display: "flex",
            padding: "8px 22px",
            borderRadius: 999,
            background: "rgba(250, 204, 21, 0.16)",
            border: "1px solid rgba(250, 204, 21, 0.4)",
            color: "#facc15",
            fontSize: 24,
            fontWeight: 700,
            marginBottom: 20,
          }}
        >
          NAVIDAD 2026
        </div>

        <div
          style={{
            fontSize: 68,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            textAlign: "center",
            marginBottom: 16,
          }}
        >
          Wishlist Navideña
        </div>

        <div
          style={{
            fontSize: 30,
            color: "#b7d3c2",
            textAlign: "center",
            maxWidth: 880,
          }}
        >
          Armá un grupo, compartí el link y cargá tus regalos con links directos.
        </div>
      </div>
    ),
    { ...size }
  );
}
