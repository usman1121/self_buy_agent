import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ToastProvider } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Buyer Agent - Autonomous Deal-to-Delivery",
  description: "AI-powered autonomous shopping agent that finds the best deals and handles checkout",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={cn("min-h-screen bg-background font-sans antialiased")}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}