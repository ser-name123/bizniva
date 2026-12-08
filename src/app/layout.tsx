import type { Metadata } from "next";
import Script from "next/script";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bizniva — AI-Powered Business Management & Automation Platform",
  description:
    "One Business. One Platform. One AI Assistant. Multi-tenant SaaS for Indian SMBs: GST Billing, Inventory, Purchases, CRM, Expenses & AI Automation.",
  icons: {
    icon: "/bizniva-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
        {/* Apply the saved theme before hydration to avoid a flash (injected into <head>). */}
        <Script id="bizniva-theme" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem('bizniva_theme');if(t==='dark'||(t===null&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();`}
        </Script>
        {children}
      </body>
    </html>
  );
}
