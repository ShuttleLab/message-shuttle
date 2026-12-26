import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Message Shuttle — Send Burn-After-Reading Messages",
    short_name: "Message Shuttle",
    description: "Secure, private and easy message delivery",
    start_url: "/",
    display: "standalone",
    background_color: "#fdf2f8",
    theme_color: "#db2777",
    orientation: "any",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
