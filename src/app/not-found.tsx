import { sitePath } from "@/lib/site-url";

export default function NotFound() {
  return (
    <div className="editorial-page">
      <header className="editorial-hero editorial-hero-lemon">
        <div className="shell">
          <h1>Page not found</h1>
          <p>Check the address or head back to selected work.</p>
        </div>
      </header>
      <div className="shell editorial-body">
        <a className="button" href={sitePath("/#work")}>Selected work</a>
      </div>
    </div>
  );
}
