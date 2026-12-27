import type { Metadata } from "next";
import { SkyPreference } from "@/app/sky-preference";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smiamporium",
  icons: {
    icon: "/hedgehog-icon.svg",
    shortcut: "/hedgehog-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SkyPreference />
        {children}
      </body>
    </html>
  );
}
