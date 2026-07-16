import type { Metadata } from "next";
import "./globals.css";
import StoreProvider from "@/store/Provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Managers App",
  description: "Coding challenge management platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-gray-50 antialiased">
        <StoreProvider>
          {children}
          <Toaster position="top-right" richColors />
        </StoreProvider>
      </body>
    </html>
  );
}
