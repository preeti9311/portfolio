import { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, Layers, Terminal } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/portfolio';
import { useReveal } from '../hooks/useReveal';
import { GitHubIcon } from './Icons';

function RepoLensVisual() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#050E1D] p-6">
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full max-w-[360px]"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="repolens-grid"
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="#1E3148"
              strokeWidth="0.7"
              strokeOpacity="0.6"
            />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#repolens-grid)" />

        {/* Subtle connecting lines */}
        <line x1="200" y1="150" x2="105" y2="85" stroke="#0FB8D4" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="200" y1="150" x2="295" y2="85" stroke="#0FB8D4" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="200" y1="150" x2="90" y2="195" stroke="#10C882" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="200" y1="150" x2="310" y2="195" stroke="#10C882" strokeOpacity="0.45" strokeWidth="1.2" />
        <line x1="200" y1="150" x2="200" y2="240" stroke="#0FB8D4" strokeOpacity="0.35" strokeWidth="1.2" />

        {/* Outer tool nodes */}
        <rect x="74" y="66" width="62" height="36" rx="8" fill="#0A1626" stroke="#1E3148" strokeWidth="1.2" />
        <text x="105" y="88" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">search</text>

        <rect x="264" y="66" width="62" height="36" rx="8" fill="#0A1626" stroke="#1E3148" strokeWidth="1.2" />
        <text x="295" y="88" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">deps</text>

        <rect x="58" y="177" width="64" height="36" rx="8" fill="#0A1626" stroke="#1E3148" strokeWidth="1.2" />
        <text x="90" y="199" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">git log</text>

        <rect x="278" y="177" width="64" height="36" rx="8" fill="#0A1626" stroke="#1E3148" strokeWidth="1.2" />
        <text x="310" y="199" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">health</text>

        <rect x="160" y="224" width="80" height="32" rx="8" fill="#0A1626" stroke="#1E3148" strokeWidth="1.2" />
        <text x="200" y="244" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">9 tools</text>

        {/* Central MCP Hub */}
        <rect x="136" y="118" width="128" height="64" rx="14" fill="#0A1626" stroke="#10C882" strokeWidth="1.6" />
        <text x="200" y="147" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">RepoLens</text>
        <text x="200" y="166" textAnchor="middle" fill="#0FB8D4" fontSize="11" fontFamily="JetBrains Mono, monospace">FastMCP Server</text>
      </svg>
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectItem }) {
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-[#0A1626] ring-1 ring-[#1E3148] transition-all duration-200 hover:ring-[#10C882]/50 hover:-translate-y-0.5">
      {/* 4:3 Visual */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#050E1D]">
        {project.thumbnail && !imageFailed ? (
          <img
            src={project.thumbnail}
            alt={project.thumbnailAlt}
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover opacity-90 transition-transform duration-500 ease-out hover:scale-[1.03]"
          />
        ) : project.id === 'repolens-mcp' ? (
          <RepoLensVisual />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#050E1D] px-6 text-center">
            {project.id === 'repolens-mcp' ? (
              <Terminal className="h-8 w-8 text-[#10C882] mb-2" aria-hidden="true" />
            ) : (
              <Layers className="h-8 w-8 text-[#0FB8D4]/80 mb-2" aria-hidden="true" />
            )}
            <span className="text-[14px] font-medium text-[#F1F5F9]">{project.title}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-6">
        <p className="text-[12.5px] font-medium text-[#0FB8D4]">{project.category}</p>

        <h3 className="mt-2 text-[20px] font-semibold leading-[1.3] tracking-[-0.015em] text-[#FFFFFF]">
          {project.title}
        </h3>

        <p className="mt-3 text-[15px] leading-[1.65] text-[#94A3B8]">
          {project.shortDescription}
        </p>

        <p className="mt-5 text-[13px] leading-[1.6] text-[#94A3B8]/90">
          {project.techStack.join(' · ')}
        </p>

        {expanded && (
          <div className="mt-5 border-t border-[#1E3148] pt-4 text-[14px] leading-[1.65] text-[#CBD5E1]">
            <p>{project.details.overview}</p>
            <ul className="mt-3 space-y-2 text-[#94A3B8]">
              {project.details.highlights.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 rounded-full bg-[#10C882] shrink-0"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-auto pt-6 flex items-center justify-between gap-4 border-t border-[#1E3148]/80">
          <div className="flex items-center gap-4">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#F1F5F9] hover:text-[#10C882] transition-colors whitespace-nowrap"
            >
              <GitHubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>

            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#F1F5F9] hover:text-[#10C882] transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#10C882] hover:text-[#0FB8D4] transition-colors whitespace-nowrap cursor-pointer"
          >
            <span>{expanded ? 'Hide Details' : 'Details'}</span>
            {expanded ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProjectsSection() {
  const { ref, isVisible } = useReveal<HTMLElement>();

  return (
    <section
      id="projects"
      ref={ref}
      className={`reveal-section bg-[#050E1D]/70 py-20 sm:py-24 ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="mx-auto max-w-[1160px] px-6">
        <div className="max-w-[620px]">
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#FFFFFF]">
            Featured Projects
          </h2>
          <p className="mt-3 text-[16px] leading-[1.65] text-[#94A3B8]">
            Selected work across MCP developer tooling, retrieval-augmented generation,
            end-to-end MLOps pipelines, and natural-language SQL assistants.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 items-start">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
