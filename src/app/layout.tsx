import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ruqaa = Aref_Ruqaa({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-ruqaa", display: "swap" });
const plex = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600", "700"], variable: "--font-plex", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "الشاهين Gift | هدايا وتغليف في جنزور، طرابلس",
  description: "باقات ورد، صناديق شوكولاتة، هدايا الخطوبة والتخرج والمواليد، وتغليف فاخر. تصفّح العروض والأسعار.",
};

export const viewport: Viewport = { themeColor: "#2b1630", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ruqaa.variable} ${plex.variable}`}>
      <body>{children}</body>
    </html>
  );
}
