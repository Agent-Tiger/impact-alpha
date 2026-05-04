import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explorer" },
  { href: "/allocator", label: "Allocator" },
  { href: "/about", label: "Research" },
];

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-[#0c0c0c]/95 backdrop-blur-xl border-b border-[#282828]" : "bg-[#0c0c0c] border-b border-[#282828]"
      }`}
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5" data-testid="nav-logo">
            <div className="w-5 h-5">
              <svg viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2.5">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
            </div>
            <span className="font-display text-[#f0ede8] text-xl leading-none tracking-tight">
              ImpactAlpha
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href ||
                (link.href !== "/" && location.pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  data-testid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`px-4 py-2 rounded-lg text-sm transition-all duration-200 ${
                    isActive
                      ? "text-[#c9a84c] font-medium"
                      : "text-[rgba(240,237,232,0.5)] hover:text-[#f0ede8]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center">
            <Link
              to="/allocator"
              data-testid="nav-cta"
              className="btn-pill btn-pill-dark px-5 py-2 text-sm"
            >
              Calculate Impact
            </Link>
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden text-[rgba(240,237,232,0.5)] hover:text-[#f0ede8] p-2 transition-colors"
            data-testid="nav-mobile-toggle"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#282828] bg-[#0c0c0c]" data-testid="nav-mobile-menu">
          <div className="px-4 py-4 space-y-1">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href ||
                (link.href !== "/" && location.pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => setMobileOpen(false)}
                  data-testid={`nav-mobile-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`block px-4 py-3 rounded-xl text-sm transition-all ${
                    isActive
                      ? "text-[#c9a84c] font-medium"
                      : "text-[rgba(240,237,232,0.5)] hover:text-[#f0ede8]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <Link
                to="/allocator"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-3 btn-pill btn-pill-dark text-sm"
              >
                Calculate My Impact
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
