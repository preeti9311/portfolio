import { useState } from 'react';
import { ArrowRight, Download, Mail, User } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from './Icons';

interface HeroSectionProps {
  onOpenResume: () => void;
}

export function HeroSection({ onOpenResume }: HeroSectionProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="home"
      className="relative bg-[#050E1D]/65 border-b border-[#1E3148] pt-10 pb-10 sm:pt-12 sm:pb-12"
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-12">
          {/* Left Text Column (~65%) */}
          <div>
            <p className="mb-3 text-[13.5px] font-medium tracking-wide text-[#10C882]">
              {PROFILE.location}
              <span aria-hidden="true" className="mx-2 text-[#1E3148]">
                ·
              </span>
              NSUT &rsquo;27
            </p>

            <h1 className="text-[clamp(2.15rem,4vw,3.35rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#FFFFFF]">
              {PROFILE.greeting}
            </h1>

            <p className="mt-3 text-[clamp(1.1rem,1.8vw,1.35rem)] font-medium leading-[1.4] tracking-[-0.01em] text-[#0FB8D4] max-w-[540px]">
              {PROFILE.tagline}
            </p>

            <p className="mt-4 text-[15.5px] leading-[1.68] text-[#94A3B8] max-w-[560px]">
              {PROFILE.heroBio}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl bg-[#10C882] px-5 py-2.5 text-[14.5px] font-semibold text-[#02140D] hover:bg-[#0EB072] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View Projects</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={onOpenResume}
                className="inline-flex items-center gap-2 rounded-xl border border-[#1E3148] bg-[#0A1626] px-5 py-2.5 text-[14.5px] font-medium text-[#F1F5F9] hover:border-[#10C882]/60 hover:bg-[#0F2136] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Download Resume</span>
              </button>
            </div>

            {/* Social Links */}
            <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-[#1E3148] pt-5">
              <a
                href={PROFILE.social.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors whitespace-nowrap"
              >
                <GitHubIcon className="w-[18px] h-[18px]" />
                <span>GitHub</span>
              </a>
              <a
                href={PROFILE.social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors whitespace-nowrap"
              >
                <LinkedInIcon className="w-[18px] h-[18px]" />
                <span>LinkedIn</span>
              </a>
              <a
                href={PROFILE.social.leetcode}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors whitespace-nowrap"
              >
                <LeetCodeIcon className="w-[18px] h-[18px]" />
                <span>LeetCode</span>
              </a>
              <a
                href={`mailto:${PROFILE.social.email}`}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#94A3B8] hover:text-[#10C882] transition-colors whitespace-nowrap"
              >
                <Mail className="w-[17px] h-[17px]" aria-hidden="true" />
                <span>Email</span>
              </a>
            </div>
          </div>

          {/* Right Portrait Column (~35%, arched editorial frame in dark slate + emerald border) */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[290px]">
              <div
                aria-hidden="true"
                className="absolute -bottom-2.5 -right-2.5 h-full w-full rounded-t-[150px] rounded-b-[20px] border border-[#10C882]/40"
              />

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[150px] rounded-b-[20px] bg-[#0A1626] p-1.5 border border-[#1E3148]">
                <div className="h-full w-full overflow-hidden rounded-t-[144px] rounded-b-[14px] bg-[#050E1D]">
                  {!imageError ? (
                    <img
                      src={PROFILE.portrait}
                      alt="Portrait of Preeti Kumari at NSUT"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="h-full w-full object-cover object-bottom scale-[1.4] origin-[50%_58%]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#0A1626] text-[#10C882]">
                      <User className="h-12 w-12 mb-2 opacity-80" aria-hidden="true" />
                      <span className="text-[14px] font-medium text-[#F1F5F9]">
                        {PROFILE.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact Full-Width Summary Strip */}
        <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-[#1E3148] pt-6 sm:grid-cols-4">
          {PROFILE.focusAreas.map((item) => (
            <div key={item.label}>
              <dt className="text-[12.5px] font-medium text-[#94A3B8]">{item.label}</dt>
              <dd className="mt-0.5 text-[15px] font-semibold tracking-tight text-[#F1F5F9] tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
