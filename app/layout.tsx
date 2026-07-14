import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { IncidentProvider } from "@/context/IncidentContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SafeSphere — AI-Powered Disaster Response Platform",
  description:
    "Protecting communities with AI-powered disaster response, hazard detection, and emergency resource dispatching.",
  keywords: "disaster response, emergency management, AI, FEMA, rescue operations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#050a14] text-slate-100 selection:bg-blue-600 selection:text-white">
        <IncidentProvider>{children}</IncidentProvider>
      </body>
    </html>
  );
}
