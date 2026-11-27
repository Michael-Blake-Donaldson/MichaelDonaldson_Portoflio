import type { Metadata } from "next";
import { Contact } from "@/components/site/contact";

export const metadata: Metadata = {
  title: "Contact · MBD / WORKS",
  description: "Find Michael Blake Donaldson and his public work on GitHub.",
};

export default function ContactPage() {
  return (
    <div className="editorial-page">
      <header className="editorial-hero editorial-hero-cobalt">
        <div className="shell"><h1>Contact</h1></div>
      </header>
      <div className="shell editorial-body"><Contact /></div>
    </div>
  );
}
