import { ImageResponse } from "next/og";

// Route segment config
export const runtime = "edge";

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = "image/png";

// Image generation
export default function Icon() {
  return new ImageResponse(
    (
      // ImageResponse JSX element
      <div
        style={{
          fontSize: 24,
          background: "transparent",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#ffaa00", // Theme color
        }}
      >
        {/* Simplified ChefHat Icon SVG */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M17 21a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1Z" />
          <path d="M6 21v-8a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v8" />
          <path d="M5.6 11a2.4 2.4 0 0 0 2.4-2.4V7a2.4 2.4 0 0 0-2.4-2.4 2.4 2.4 0 0 0-2.4 2.4v1.6A2.4 2.4 0 0 0 5.6 11Z" />
          <path d="M10.4 11a2.4 2.4 0 0 0 2.4-2.4V7a2.4 2.4 0 0 0-2.4-2.4 2.4 2.4 0 0 0-2.4 2.4v1.6A2.4 2.4 0 0 0 10.4 11Z" />
          <path d="M15.2 11a2.4 2.4 0 0 0 2.4-2.4V7a2.4 2.4 0 0 0-2.4-2.4 2.4 2.4 0 0 0-2.4 2.4v1.6A2.4 2.4 0 0 0 15.2 11Z" />
        </svg>
      </div>
    ),
    // ImageResponse options
    {
      ...size,
    }
  );
}
