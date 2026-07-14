import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Your AI Assistant",
  description: "Build your own AI assistant — chat + a simple Manage screen.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
