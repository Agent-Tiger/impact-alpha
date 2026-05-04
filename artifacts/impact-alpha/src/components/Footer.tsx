import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0c0c0c] border-t border-[#282828]" data-testid="footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-5">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#c9a84c" strokeWidth="2.5">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
              <span className="font-display text-[#f0ede8] text-xl leading-none">ImpactAlpha</span>
            </div>
            <p className="text-[rgba(240,237,232,0.5)] text-sm leading-relaxed max-w-sm">
              Maximize the real-world impact of every dollar you give. We help you find and allocate to the charities that deliver the most good per dollar donated.
            </p>
            <p className="mt-4 text-[11px] text-[rgba(240,237,232,0.3)] leading-relaxed max-w-sm">
              Data sourced from GiveWell, Charity Navigator, and published academic research. ImpactAlpha scores are estimates and are not financial advice.
            </p>
          </div>

          <div>
            <h3 className="text-[rgba(240,237,232,0.35)] font-medium text-xs mb-5 uppercase tracking-wider">Explore</h3>
            <ul className="space-y-3">
              {[
                { href: "/", label: "Home" },
                { href: "/explore", label: "Charity Explorer" },
                { href: "/allocator", label: "Donation Allocator" },
                { href: "/about", label: "The Research" },
              ].map((link) => (
                <li key={link.href}>
                  <Link to={link.href} className="text-[rgba(240,237,232,0.5)] hover:text-[#f0ede8] text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[rgba(240,237,232,0.35)] font-medium text-xs mb-5 uppercase tracking-wider">Data Sources</h3>
            <ul className="space-y-3">
              {[
                { label: "GiveWell", href: "https://www.givewell.org" },
                { label: "Charity Navigator", href: "https://www.charitynavigator.org" },
                { label: "Our World in Data", href: "https://ourworldindata.org" },
                { label: "Giving What We Can", href: "https://www.givingwhatwecan.org" },
              ].map((source) => (
                <li key={source.label}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-[rgba(240,237,232,0.5)] hover:text-[#c9a84c] text-sm transition-colors group"
                  >
                    {source.label}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-[#282828] mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[rgba(240,237,232,0.3)] text-xs">
            © {new Date().getFullYear()} ImpactAlpha. Built for demonstration purposes.
          </p>
          <p className="text-[rgba(240,237,232,0.3)] text-xs">
            Scores are estimates. Always do your own research.
          </p>
        </div>
      </div>
    </footer>
  );
}
