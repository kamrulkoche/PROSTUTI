import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Prostuti — প্রস্তুতি",
    short_name: "Prostuti",
    description: "পরিকল্পিত পড়াশোনা, MCQ পরীক্ষা, অগ্রগতি বিশ্লেষণ ও AI স্টাডি সহায়ক।",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    lang: "bn",
    background_color: "#f7f6f2",
    theme_color: "#3c3fd6",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: "পরীক্ষা দিন", url: "/dashboard/exams" },
      { name: "AI টিউটর", url: "/dashboard/ai-tutor" },
      { name: "স্টাডি প্ল্যান", url: "/dashboard/study-plan" },
    ],
  };
}
