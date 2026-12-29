import { useEffect, useState } from 'react';
import { FileText, Menu, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface NavbarProps {
  onOpenResume: () => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ onOpenResume }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);

      const scrollPosition = window.scrollY + 140;
      let current = 'home';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollPosition) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`no-print sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#020813]/92 backdrop-blur-md border-b border-[#1E3148]'
          : 'bg-[#020813]/85 backdrop-blur-sm border-b border-[#1E3148]/50'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#home"
          className="text-[17px] font-semibold tracking-tight text-[#F1F5F9] whitespace-nowrap shrink-0 hover:text-[#10C882] transition-colors"
        >
          {PROFILE.name}
        </a>

        {/* Zone 2: Clean single-line typography navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#94A3B8]"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#10C882]'
                    : 'text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] rounded-full bg-[#10C882] transition-transform duration-200 origin-left ${
                    isActive ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary Resume CTA + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenResume}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-[#10C882] px-4 py-2 text-[14px] font-semibold text-[#02140D] hover:bg-[#0EB072] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-4 h-4" aria-hidden="true" />
            <span>Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#1E3148] bg-[#0A1626] text-[#F1F5F9] hover:border-[#10C882]/60 hover:text-[#10C882] transition-colors shrink-0 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-[#1E3148] bg-[#050E1D] px-6 pb-5 pt-2 shadow-lg">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={handleNavClick}
                  className={`rounded-lg px-3 py-2.5 text-[15px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#10C882]/15 text-[#10C882]'
                      : 'text-[#94A3B8] hover:bg-[#0A1626] hover:text-[#F1F5F9]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenResume();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#10C882] px-4 py-2.5 text-[15px] font-semibold text-[#02140D] hover:bg-[#0EB072] transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>Resume</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
