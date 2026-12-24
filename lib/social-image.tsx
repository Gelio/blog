import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { siteName } from "./site.ts";

const readFont = (weight: 400 | 700) =>
  readFile(
    path.join(
      process.cwd(),
      `node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-${weight}-normal.woff`,
    ),
  );

/** Image shown when a page is shared, e.g. on social media */
export const createSocialImage = async (title: string) => {
  const [regular, bold] = await Promise.all([readFont(400), readFont(700)]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#1d6891",
        color: "#ffffff",
        fontFamily: "Schibsted Grotesk",
      }}
    >
      <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.1 }}>
        {title}
      </div>
      <div style={{ fontSize: 36 }}>{`${siteName} · gregroz.me`}</div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Schibsted Grotesk", data: regular, weight: 400 },
        { name: "Schibsted Grotesk", data: bold, weight: 700 },
      ],
    },
  );
};
