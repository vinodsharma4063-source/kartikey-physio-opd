import type { Metadata, Viewport } from "next";
import "./globals.css";
import { clinic } from "@/lib/clinic";
import { Providers } from "./providers";
export const metadata: Metadata = {
  title: { default: clinic.name, template: `%s | Kartikey Physiotherapy Clinic` },
  description: "Clinic management and patient rehabilitation portal.",
  applicationName: clinic.name,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Kartikey Physio" }
};
export const viewport: Viewport = { themeColor: "#0F6CBD", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Providers>{children}</Providers></body></html>;
}
