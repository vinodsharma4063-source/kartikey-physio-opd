import type { Metadata, Viewport } from "next";
import "./globals.css";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = {
  title: {
    default: clinic.name,
    template: `%s | Kartikey Physiotherapy Clinic`
  },
  description: "Clinic management and patient rehabilitation portal.",
  applicationName: clinic.name,
  manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = {
  themeColor: "#0F6CBD",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
