import { useEffect } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020813]/80 p-4 backdrop-blur-[3px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-[88vh] w-full max-w-[880px] flex-col overflow-hidden rounded-2xl bg-[#0A1626] shadow-2xl ring-1 ring-[#1E3148]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#1E3148] px-6 py-4">
          <div>
            <h2
              id="resume-modal-title"
              className="text-[17px] font-semibold text-[#FFFFFF]"
            >
              Resume — {PROFILE.name}
            </h2>
            <p className="text-[13px] text-[#94A3B8]">
              B.Tech CSAI · NSUT (2023–2027)
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={PROFILE.resumePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E3148] bg-[#050E1D] px-3.5 py-2 text-[13.5px] font-medium text-[#F1F5F9] hover:border-[#10C882]/60 hover:text-[#10C882] transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Open PDF</span>
            </a>

            <a
              href={PROFILE.resumePdfUrl}
              download="Preeti_Kumari_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-lg bg-[#10C882] px-4 py-2 text-[13.5px] font-semibold text-[#02140D] hover:bg-[#0EB072] transition-colors whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume preview"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#0F2136] hover:text-[#FFFFFF] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded Attached Resume PDF */}
        <div className="flex-1 bg-[#050E1D]">
          <iframe
            src={PROFILE.resumePdfUrl}
            title="Preeti Kumari Resume PDF"
            className="h-full w-full border-0 bg-white"
          />
        </div>
      </div>
    </div>
  );
}
