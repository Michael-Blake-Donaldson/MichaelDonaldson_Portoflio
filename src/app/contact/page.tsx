import { Contact } from "@/components/site/contact";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata = pageMetadata(
  "Contact · MBD / WORKS",
  "Contact Michael Blake Donaldson or explore his work on GitHub.",
  "/contact/",
);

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
