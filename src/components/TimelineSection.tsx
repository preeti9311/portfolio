import { TIMELINE } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';

export function TimelineSection() {
  const { ref, isVisible } = useReveal<HTMLElement>();

  return (
    <section
      id="education"
      ref={ref}
      className={`reveal-section bg-[#020813]/85 border-y border-[#1E3148] py-20 sm:py-24 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
              Education &amp; Certifications
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#94A3B8] max-w-[300px]">
              Academic background from NSUT and school alongside verified workshops and certifications.
            </p>
          </div>

          <div className="lg:col-span-8">
            <ol className="relative border-l border-[#1E3148] pl-7 space-y-10">
              {TIMELINE.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[34px] top-1.5 h-3 w-3 rounded-full bg-[#020813] ring-2 ring-[#10C882]"
                  />

                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="text-[18px] font-semibold leading-[1.35] text-[#FFFFFF]">
                      {entry.role}
                    </h3>
                    <span className="font-mono text-[13px] text-[#0FB8D4] tabular-nums whitespace-nowrap">
                      {entry.period}
                    </span>
                  </div>

                  <p className="mt-1 text-[14.5px] font-medium text-[#CBD5E1]">
                    {entry.organization}
                    <span aria-hidden="true" className="mx-2 text-[#1E3148]">
                      ·
                    </span>
                    {entry.location}
                  </p>

                  {entry.meta && (
                    <p className="mt-2 font-mono text-[13px] font-medium text-[#10C882] tabular-nums">
                      {entry.meta}
                    </p>
                  )}

                  <p className="mt-2.5 text-[15px] leading-[1.68] text-[#94A3B8] max-w-[62ch]">
                    {entry.summary}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
