import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PNG CONNECT | Business Number Leasing",
  description: "Authorised long-term leasing of Papua New Guinea business numbers.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
