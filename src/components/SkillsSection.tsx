import {
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  Server,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';

const CATEGORY_ICONS: Record<string, typeof Code2> = {
  languages: Code2,
  'ml-genai': BrainCircuit,
  backend: Server,
  'databases-tools': Database,
  'core-cs': Cpu,
};

export function SkillsSection() {
  const { ref, isVisible } = useReveal<HTMLElement>();

  return (
    <section
      id="skills"
      ref={ref}
      className={`reveal-section bg-[#020813]/85 border-y border-[#1E3148] py-20 sm:py-24 ${
        isVisible ? 'is-visible' : ''
      }`}
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="max-w-[600px]">
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
            Technical Skills
          </h2>
          <p className="mt-3 text-[16px] leading-[1.65] text-[#94A3B8]">
            Technologies and computer science foundations I work with across coursework,
            projects, and algorithmic problem solving.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Code2;
            return (
              <div
                key={category.id}
                className="flex flex-col rounded-2xl bg-[#0A1626] p-6 ring-1 ring-[#1E3148] transition-colors duration-200 hover:bg-[#0C1B2E] hover:ring-[#10C882]/45"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#10C882]/12 text-[#10C882] ring-1 ring-[#10C882]/25 shrink-0">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#FFFFFF]">
                    {category.title}
                  </h3>
                </div>

                <p className="mt-3 text-[14px] leading-[1.6] text-[#94A3B8]">
                  {category.description}
                </p>

                <div className="mt-5 border-t border-[#1E3148] pt-4">
                  <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[14px] font-medium text-[#CBD5E1]">
                    {category.items.map((skill) => (
                      <li key={skill} className="whitespace-nowrap">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
