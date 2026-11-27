import type { Metadata } from "next";
import "@fontsource/archivo-black/latin-400.css";
import "@fontsource-variable/inter/wght.css";
import "./globals.css";
import "./editorial.css";
import { Footer } from "@/components/site/footer";
import { Navigation } from "@/components/site/navigation";

export const metadata: Metadata = {
  title: "MBD / WORKS — Michael Blake Donaldson",
  description: "Software engineering, autonomous systems, simulation, and design by Michael Blake Donaldson.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main" tabIndex={0}>Skip to content</a>
        <Navigation />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
