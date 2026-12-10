import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";

export default function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      <div className="beta-bar">
        <span className="pulse-dot" /> Private beta · The app is coming soon · Now accepting our first beta testers
      </div>
      <header className="nav">
        <Link to="/" className="logo">
          <span className="logo-mark">H</span><span>hagglr<span className="logo-ai">.ai</span></span>
        </Link>
        <nav>
          <NavLink to="/deals">Deals</NavLink>
          <NavLink to="/auctions">Auctions</NavLink>
          <Link to="/#partners">Partners</Link>
          <NavLink to="/onboarding">Onboarding</NavLink>
          <Link to="/#apply" className="btn btn-sm">Request access</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div>
          <span className="logo small"><span className="logo-mark">H</span><span>hagglr<span className="logo-ai">.ai</span></span></span>
          <p>Agentic commerce for the vibe economy. Built in SF by people who used to work at places you'd recognize.</p>
        </div>
        <div className="footer-meta">
          <span>Backed by Andreessen Horowitz (seed)</span>
          <span>SOC 2 Type II pending (vibes-certified)</span>
          <span>© {new Date().getFullYear()} Hagglr Labs, Inc.</span>
        </div>
      </footer>
    </>
  );
}
