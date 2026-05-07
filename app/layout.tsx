import type { Metadata } from "next";
import { Bungee, Nunito_Sans, Space_Mono } from "next/font/google";
import { ConvexClientProvider } from "./ConvexClientProvider";
import "./globals.css";

const display = Bungee({
  variable: "--font-display",
  subsets: ["latin"],
  weight: "400",
});

const sans = Nunito_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "700", "800", "900"],
});

const mono = Space_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Medical Fibbage",
  description: "A realtime medical bluffing party game.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
