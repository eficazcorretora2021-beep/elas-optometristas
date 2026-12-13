import { ImageResponse } from "next/og";

export const alt = "ELAS OPTOMETRISTAS — Uma visão. Muitas mulheres. Uma profissão mais forte.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(160deg, #050f1f, #173257)", color: "#FCFAF6", fontFamily: "serif" }}>
        <svg width="160" height="160" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="30.5" fill="none" stroke="#C2A26A" strokeWidth="1.2" opacity="0.55" />
          <path d="M22 19.5 L19.5 14.5 M32 17 L32 11.5 M42 19.5 L44.5 14.5" stroke="#C2A26A" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M8 33 C 17 20, 47 20, 56 33 C 47 46, 17 46, 8 33 Z" fill="none" stroke="#C2A26A" strokeWidth="2.2" />
          <circle cx="32" cy="33" r="10" fill="#0A1A33" stroke="#C2A26A" strokeWidth="1.6" />
          <circle cx="32" cy="33" r="3.2" fill="#C2A26A" />
        </svg>
        <div style={{ display: "flex", marginTop: 30, fontSize: 84, letterSpacing: 8, fontWeight: 700 }}>
          <span>ELAS&nbsp;</span><span style={{ color: "#C2A26A" }}>OPTOMETRISTAS</span>
        </div>
        <div style={{ marginTop: 18, fontSize: 38, color: "#E4D1AD", fontStyle: "italic" }}>Uma visão. Muitas mulheres. Uma profissão mais forte.</div>
        <div style={{ marginTop: 26, fontSize: 24, letterSpacing: 6, color: "#D4B98A", textTransform: "uppercase" }}>Rede Nacional de Mulheres Optometristas</div>
      </div>
    ),
    size,
  );
}
