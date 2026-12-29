import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from './Icons';

export function ContactSection() {
  const { ref, isVisible } = useReveal<HTMLElement>();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.social.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts; mailto link remains available
    }
  };

  return (
    <>
      <section
        id="contact"
        ref={ref}
        className={`reveal-section bg-[#050E1D]/70 py-20 sm:py-28 ${
          isVisible ? 'is-visible' : ''
        }`}
      >
        <div className="mx-auto max-w-[780px] px-6 text-center">
          <p className="text-[13.5px] font-medium text-[#0FB8D4]">Get in Touch</p>

          <h2 className="mt-3 text-[clamp(2rem,3.6vw,2.75rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[#FFFFFF]">
            Let&rsquo;s build something meaningful together.
          </h2>

          <p className="mx-auto mt-5 max-w-[540px] text-[16px] leading-[1.7] text-[#94A3B8]">
            Open to AI/ML Engineer, Generative AI Engineer, and Software Development
            Engineer internships and full-time opportunities, as well as thoughtful
            collaborations.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <a
              href={`mailto:${PROFILE.social.email}`}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#10C882] px-6 py-3.5 text-[15px] font-semibold text-[#02140D] hover:bg-[#0EB072] transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{PROFILE.social.email}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-2 rounded-xl border border-[#1E3148] bg-[#0A1626] px-4 py-3.5 text-[14px] font-medium text-[#F1F5F9] hover:border-[#10C882]/60 hover:bg-[#0F2136] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#10C882]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-8">
            <a
              href={PROFILE.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14.5px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors"
            >
              <LinkedInIcon className="w-[18px] h-[18px]" />
              <span>LinkedIn</span>
            </a>
            <a
              href={PROFILE.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14.5px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors"
            >
              <GitHubIcon className="w-[18px] h-[18px]" />
              <span>GitHub</span>
            </a>
            <a
              href={PROFILE.social.leetcode}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14.5px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors"
            >
              <LeetCodeIcon className="w-[18px] h-[18px]" />
              <span>LeetCode</span>
            </a>
          </div>
        </div>
      </section>

      <footer className="no-print border-t border-[#1E3148] bg-[#020813]/95">
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-4 px-6 py-7 text-[13.5px] text-[#94A3B8] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {PROFILE.name}</p>
          <p>
            NSUT &middot; B.Tech Computer Science &amp; Artificial Intelligence
          </p>
        </div>
      </footer>
    </>
  );
}
