import { Award, Code, ShieldCheck } from 'lucide-react';
import { ACHIEVEMENTS } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';

const ACHIEVEMENT_ICONS: Record<string, typeof Award> = {
  'nptel-data-analytics': Award,
  'nptel-ethical-hacking': ShieldCheck,
  'leetcode-500': Code,
};

export function AchievementsSection() {
  const { ref, isVisible } = useReveal<HTMLElement>();

  return (
    <section
      id="achievements"
      ref={ref}
      className={`reveal-section bg-[#050E1D]/70 py-20 sm:py-24 ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="max-w-[600px]">
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
            Achievements
          </h2>
          <p className="mt-3 text-[16px] leading-[1.65] text-[#94A3B8]">
            National certification rankings and sustained algorithmic problem solving.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ACHIEVEMENTS.map((item) => {
            const Icon = ACHIEVEMENT_ICONS[item.id] ?? Award;
            return (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl bg-[#0A1626] p-7 ring-1 ring-[#1E3148] transition-all duration-200 hover:ring-[#10C882]/50 hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#10C882]/12 text-[#10C882] ring-1 ring-[#10C882]/25">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-[12.5px] font-medium text-[#94A3B8]">
                    {item.meta}
                  </span>
                </div>

                <p className="mt-6 text-[34px] font-bold leading-none tracking-[-0.03em] text-[#10C882] tabular-nums">
                  {item.headline}
                </p>

                <h3 className="mt-3 text-[18px] font-semibold leading-[1.35] text-[#FFFFFF]">
                  {item.title}
                </h3>

                <p className="mt-1 text-[13px] font-medium text-[#0FB8D4]">
                  {item.issuer}
                </p>

                <p className="mt-4 text-[14.5px] leading-[1.65] text-[#94A3B8]">
                  {item.summary}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
