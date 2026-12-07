import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

export interface GlassSelectOption {
  value: string;
  label: string;
}

interface GlassSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: GlassSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  size?: 'sm' | 'md' | 'xs';
  disabled?: boolean;
}

export function GlassSelect({
  value,
  onChange,
  options,
  placeholder = 'Select...',
  ariaLabel,
  className = '',
  size = 'md',
  disabled = false,
}: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const toggleOpen = () => {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        const currentIdx = options.findIndex((o) => o.value === value);
        setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);
      }
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      toggleOpen();
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, options.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + options.length) % Math.max(1, options.length));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = options[highlightedIndex];
      if (target) {
        onChange(target.value);
        setOpen(false);
      }
    }
  };

  const heightClass =
    size === 'xs' ? 'h-8 px-2.5 text-xs' : size === 'sm' ? 'h-9 px-3 text-sm' : 'h-10 px-3.5 text-sm';

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-50' : ''} ${className}`}>
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={toggleOpen}
        onKeyDown={handleKeyDown}
        className={`glass-input flex w-full items-center justify-between gap-2 rounded-2xl text-left transition-all ${heightClass} ${
          open ? 'border-cyan-500/75 ring-2 ring-cyan-500/20' : ''
        } disabled:opacity-50`}
      >
        <span
          className={`truncate ${
            selectedOption ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
            open ? 'rotate-180 text-cyan-600 dark:text-cyan-400' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="glass-panel-strong animate-toast-in absolute left-0 right-0 z-50 mt-2 max-h-64 min-w-[180px] overflow-y-auto rounded-2xl p-1.5 shadow-2xl"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <li
                key={`${opt.value}-${idx}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500/25 via-indigo-500/20 to-fuchsia-500/15 font-semibold text-cyan-900 dark:text-cyan-100'
                    : isHighlighted
                      ? 'bg-white/55 text-[var(--text-primary)] dark:bg-white/10'
                      : 'text-[var(--text-secondary)] hover:bg-white/45 dark:hover:bg-white/10'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-cyan-600 dark:text-cyan-300"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
