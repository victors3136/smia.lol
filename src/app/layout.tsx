import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Posts",
  description: "A simple place to share photos and notes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
