import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Kartikey Physiotherapy & Rehabilitation Clinic",
    short_name: "Kartikey Physio",
    description: "Clinic management and patient rehabilitation",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f3f7fb",
    theme_color: "#0f6cbd",
    lang: "hi-IN",
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any maskable" }
    ]
  };
}
