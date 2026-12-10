import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Logo, { Sparkle } from "./Logo";

export default function Layout() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <>
      <div className="beta-bar">
        <Sparkle size={12} /> Private beta. The app is coming soon, and we're letting in our first testers now.
      </div>
      <header className="nav">
        <Link to="/" className="logo" aria-label="Shady Bid home">
          <Logo height={40} />
        </Link>
        <nav>
          <NavLink to="/deals">Deals</NavLink>
          <NavLink to="/auctions">Auctions</NavLink>
          <Link to="/#partners">Partners</Link>
          <NavLink to="/onboarding">Onboarding</NavLink>
          <Link to="/#apply" className="btn btn-sm">Request an invite</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="footer">
        <div>
          <span className="logo small"><Logo height={38} /></span>
          <p>Travel perks, quietly unlocked. Built in SF by people who used to work at places you'd recognize.</p>
        </div>
        <div className="footer-meta">
          <span>Backed by Andreessen Horowitz (seed)</span>
          <span>SOC 2 Type II pending (vibes-certified)</span>
          <span>© {new Date().getFullYear()} Shady Bid Labs, Inc.</span>
        </div>
      </footer>
    </>
  );
}
