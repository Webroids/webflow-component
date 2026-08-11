import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Vault — Webflow components",
  description: "Private Webflow component library",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f%5B%5D=clash-grotesk@400,500,600,700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
