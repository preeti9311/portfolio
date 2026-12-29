import { PROFILE } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';

export function AboutSection() {
  const { ref, isVisible } = useReveal<HTMLElement>();

  return (
    <section
      id="about"
      ref={ref}
      className={`reveal-section bg-[#020813]/85 border-b border-[#1E3148] py-20 sm:py-24 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
              About Me
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#94A3B8] max-w-[280px]">
              Curiosity for intelligent systems, grounded in computer science fundamentals.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="space-y-5 text-[16px] leading-[1.78] text-[#CBD5E1] max-w-[68ch]">
              {PROFILE.about.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#1E3148] pt-7 sm:grid-cols-3">
              <div>
                <p className="text-[13px] font-medium text-[#94A3B8]">University</p>
                <p className="mt-1 text-[15px] font-semibold text-[#F1F5F9]">
                  NSUT, New Delhi
                </p>
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#94A3B8]">Degree</p>
                <p className="mt-1 text-[15px] font-semibold text-[#F1F5F9]">
                  B.Tech CSAI ({PROFILE.batch})
                </p>
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#94A3B8]">CGPA</p>
                <p className="mt-1 font-mono text-[15px] font-medium text-[#10C882] tabular-nums">
                  {PROFILE.cgpa} / 10.0
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
