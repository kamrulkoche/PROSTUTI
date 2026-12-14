import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Inter } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const hind = Hind_Siliguri({
  variable: "--font-hind",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Prostuti — সঠিক প্রস্তুতিতে এগিয়ে থাকুন",
    template: "%s · Prostuti",
  },
  description: "Prostuti — বাংলাদেশি শিক্ষার্থীদের জন্য পরিকল্পিত পড়াশোনা, MCQ পরীক্ষা, অগ্রগতি বিশ্লেষণ ও AI স্টাডি অ্যাসিস্ট্যান্ট।",
  applicationName: "Prostuti",
  appleWebApp: { capable: true, title: "Prostuti", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1020" },
  ],
  width: "device-width",
  initialScale: 1,
};

// Applies the saved theme before paint (avoids a light→dark flash).
const themeScript = `try{var s=JSON.parse(localStorage.getItem('prostuti-demo-v1')||'{}').state||{};if(s.theme==='dark')document.documentElement.classList.add('dark');if(s.lang)document.documentElement.lang=s.lang;}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${hind.variable} ${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
