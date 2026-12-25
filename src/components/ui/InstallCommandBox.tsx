import { useState } from 'react';
import { Button } from './Button';
import styles from './InstallCommandBox.module.css';

export interface InstallOption {
  readonly id: string;
  readonly label: string;
  readonly command: string;
}

const DEFAULT_OPTIONS: readonly InstallOption[] = [
  {
    id: 'unix',
    label: 'macOS / Linux',
    command:
      'curl -fsSL https://raw.githubusercontent.com/OpenGigantic/hachi/main/install.sh | bash',
  },
  {
    id: 'windows',
    label: 'Windows PowerShell',
    command: 'irm https://raw.githubusercontent.com/OpenGigantic/hachi/main/install.ps1 | iex',
  },
  {
    id: 'uv',
    label: 'uv tool',
    command: 'uv tool install hachi-og && hachi quickstart',
  },
  {
    id: 'source',
    label: 'From source',
    command: 'git clone https://github.com/OpenGigantic/hachi && cd hachi && uv sync',
  },
];

export interface InstallCommandBoxProps {
  options?: readonly InstallOption[];
}

export function InstallCommandBox({ options = DEFAULT_OPTIONS }: InstallCommandBoxProps) {
  const [selectedId, setSelectedId] = useState<string>(options[0]?.id ?? 'unix');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const activeOption = options.find((opt) => opt.id === selectedId) ?? options[0];

  const handleCopy = async (): Promise<void> => {
    if (!activeOption || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(activeOption.command);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1800);
    } catch {
      setIsCopied(false);
    }
  };

  if (!activeOption) {
    return null;
  }

  return (
    <div className={styles.box} aria-label="Install Hachi commands">
      <div className={styles.tabs} role="tablist" aria-label="Installer platform">
        {options.map((opt) => {
          const isSelected = opt.id === activeOption.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`${styles.tab} ${isSelected ? styles.activeTab : ''}`}
              onClick={() => {
                setSelectedId(opt.id);
                setIsCopied(false);
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <div className={styles.row}>
        <code className={styles.code}>
          <span className={styles.prompt} aria-hidden="true">
            $
          </span>
          {activeOption.command}
        </code>
        <Button variant="secondary" size="sm" onClick={handleCopy}>
          {isCopied ? 'Copied' : 'Copy'}
        </Button>
      </div>
    </div>
  );
}
