import { ImageResponse } from "next/og";

export const alt = "RAYNE — Discover your next story";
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
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
          color: "white",
          background: "#0B0B0F",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 720,
            height: 720,
            right: -140,
            top: -270,
            borderRadius: 9999,
            background: "radial-gradient(circle, rgba(255,77,87,0.20), rgba(255,77,87,0) 68%)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <svg width="112" height="112" viewBox="0 0 40 40" fill="none">
            <path d="M10.5 32V8.5H22c5.5 0 8.9 2.8 8.9 7.2s-3.3 7.1-8.9 7.1H10.5" stroke="white" strokeWidth="2.45" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21.7 22.8 32.6 32" stroke="white" strokeWidth="2.45" strokeLinecap="round" />
            <circle cx="32.8" cy="8.5" r="2.15" fill="#FF4D57" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 86, fontWeight: 700, letterSpacing: 18 }}>RAYNE</div>
            <div style={{ marginTop: 18, fontSize: 23, letterSpacing: 3, color: "#A7A7B2" }}>
              DISCOVER YOUR NEXT STORY
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 42, left: 54, fontSize: 16, color: "#6E6E78", letterSpacing: 4 }}>
          RAYNE · YOUR MEDIA UNIVERSE
        </div>
      </div>
    ),
    { ...size },
  );
}
