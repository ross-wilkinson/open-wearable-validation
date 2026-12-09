import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../theme/useTheme.ts';

const NEXT_LABELS = {
  light: 'Switch to light theme',
  dark: 'Switch to dark theme',
  system: 'Switch to system theme',
} as const;

export default function ThemeToggle() {
  const { nextChoice, cycle } = useTheme();
  const Icon = nextChoice === 'light' ? Sun : nextChoice === 'dark' ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={cycle}
      title={NEXT_LABELS[nextChoice]}
      aria-label={NEXT_LABELS[nextChoice]}
      className="rounded-md p-2 text-ink-secondary transition-colors hover:bg-ink/5 hover:text-ink"
    >
      <Icon size={18} aria-hidden />
    </button>
  );
}
