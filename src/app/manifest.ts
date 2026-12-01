import type { MetadataRoute } from "next";
import { STORE } from "@/lib/config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: STORE.name,
    short_name: "Zorie",
    description:
      "Handcrafted bead jewellery, gemstone bracelets and customized name pieces, made with care in Nigeria.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7F1E6",
    theme_color: "#5C4033",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
