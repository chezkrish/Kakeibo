import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';

interface AboutAuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LINKEDIN_URL = 'https://www.linkedin.com/in/chezkrish/';

const OTHER_TOOLS: Array<{
  name: string;
  description: string;
  url: string;
}> = [
  {
    name: 'Tool Placeholder 01',
    description: 'Add a short description and link for your next productivity or finance tool.',
    url: '',
  },
  {
    name: 'Tool Placeholder 02',
    description: 'Reserve this space for another app, template, or side project.',
    url: '',
  },
];

export function AboutAuthorModal({ isOpen, onClose }: AboutAuthorModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-author-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#FBF8F1] border border-[#DED6C6] rounded-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#DED6C6] flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-[#6B6459]">
              Author&apos;s Note
            </p>
            <h2
              id="about-author-title"
              className="font-serif text-2xl font-semibold text-[#1C1917]"
            >
              About the Author
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-[#6B6459] hover:text-[#1C1917] rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-sm text-[#1C1917] leading-relaxed">
          <p className="font-serif italic text-xl text-[#1C1917] leading-snug pb-4 border-b border-[#DED6C6]">
            &ldquo;After trying out multiple ways, both digital and manual, I
            decided to vibe code this tool to help myself and people like
            me find where the money goes, how to control it, and how to stick to
            a plan.&rdquo;
          </p>

          <p className="text-[#6B6459]">
            Built around the calm, deliberate Kakebo rhythm, this ledger gives
            you a choice: track expenses digitally with automatic math, print
            blank sheets to fill out by hand, or archive finished months on
            paper, all while keeping your numbers private in your own browser.
          </p>

          {/* LinkedIn Connect */}
          <div className="pt-2 border-t border-[#DED6C6]">
            <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-2">
              Connect
            </p>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-[#DED6C6] hover:border-[#1C1917] rounded transition-colors"
            >
              <div>
                <span className="block text-sm font-medium text-[#1C1917]">
                  LinkedIn Profile
                </span>
                <span className="block text-xs text-[#6B6459] font-mono">
                  {LINKEDIN_URL.replace('https://www.', '')}
                </span>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#284B63] shrink-0" aria-hidden="true" />
            </a>
          </div>

          {/* Other Tools Placeholders */}
          <div className="pt-2 border-t border-[#DED6C6]">
            <p className="text-xs uppercase tracking-widest text-[#6B6459] mb-2">
              More Tools by the Author
            </p>
            <div className="space-y-2.5">
              {OTHER_TOOLS.map((tool) =>
                tool.url ? (
                  <a
                    key={tool.name}
                    href={tool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 px-4 py-3 bg-white border border-[#DED6C6] hover:border-[#1C1917] rounded transition-colors"
                  >
                    <div>
                      <span className="block text-sm font-medium text-[#1C1917]">
                        {tool.name}
                      </span>
                      <span className="block text-xs text-[#6B6459]">
                        {tool.description}
                      </span>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#284B63] shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <div
                    key={tool.name}
                    className="flex items-center justify-between gap-3 px-4 py-3 bg-[#F3EDE0]/60 border border-dashed border-[#DED6C6] rounded"
                  >
                    <div>
                      <span className="block text-sm font-medium text-[#1C1917]">
                        {tool.name}
                      </span>
                      <span className="block text-xs text-[#6B6459]">
                        {tool.description}
                      </span>
                    </div>
                    <span className="text-xs text-[#6B6459] whitespace-nowrap shrink-0">
                      Coming soon
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-sm font-medium text-white bg-[#1C1917] hover:bg-[#332E2A] rounded transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
