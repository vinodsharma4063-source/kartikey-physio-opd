import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kartikey Physiotherapy & Rehabilitation Clinic",
    short_name: "Kartikey Physio",
    description: "Clinic management and patient rehabilitation",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f3f7fb",
    theme_color: "#0f6cbd",
    icons: []
  };
}
