import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { FavoritesProvider } from "@/context/FavoritesProvider";
import { AuthProvider } from "@/context/AuthProvider";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Staybnb | Find your place to stay",
    template: "%s | Staybnb",
  },
  description:
    "Discover unique stays, beautiful homes and unforgettable places around the world with Staybnb.",
  applicationName: "Staybnb",
  keywords: [
    "Staybnb",
    "vacation rentals",
    "holiday homes",
    "short-term stays",
    "travel accommodation",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen flex flex-col font-sans antialiased">
        <AuthProvider>
          <FavoritesProvider>{children}<Toaster position="top-center" richColors closeButton /></FavoritesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
