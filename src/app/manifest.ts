import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CampusGPT",
    short_name: "CampusGPT",
    description: "AI-powered college assistant for students",
    start_url: "/",
    display: "standalone",
    background_color: "#f9fafb", // Tailwind gray-50
    theme_color: "#2563eb", // Tailwind blue-600
    icons: [
      {
        src: "/logo.png", // Reusing existing logo
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable"
      },
      {
        src: "/logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any"
      }
    ],
  };
}
