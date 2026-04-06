'use client';

type FlowButtonVariant = 'primary' | 'secondary' | 'secondaryFilled' | 'submit';

interface FlowButtonProps {
  text?: string;
  variant?: FlowButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

const variants: Record<FlowButtonVariant, {
  fill: string;
  text: string;
  border: string;
  initialBg: string;
}> = {
  primary: {
    fill: '#fbfea5',
    text: '#1a1f1a',
    border: 'rgba(26,31,26,0.35)',
    initialBg: 'transparent',
  },
  secondary: {
    fill: '#aeb9a1',
    text: '#1a1f1a',
    border: 'rgba(26,31,26,0.25)',
    initialBg: 'transparent',
  },
  secondaryFilled: {
    fill: '#fbfea5',
    text: '#1a1f1a',
    border: 'transparent',
    initialBg: '#aeb9a1',
  },
  submit: {
    fill: '#fbfea5',
    text: '#1a1f1a',
    border: 'transparent',
    initialBg: '#aeb9a1',
  },
};

function Arrow({ color }: { color: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ display: 'block' }} aria-hidden="true">
      <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function FlowButton({
  text = 'Flow Button',
  variant = 'primary',
  type = 'button',
  disabled = false,
}: FlowButtonProps) {
  const v = variants[variant];
  const id = `fb-${variant}`;

  return (
    <>
      <style>{`
        .${id} {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          border-radius: 999px;
          border: 1.5px solid ${v.border};
          padding: 0.875rem 2.5rem;
          min-width: 11rem;
          background: ${v.initialBg};
          color: ${v.text};
          font-family: var(--font-serif);
          font-size: 1rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          cursor: pointer;
          align-self: flex-start;
          transition: border-radius 600ms cubic-bezier(0.23,1,0.32,1),
                      border-color 400ms ease,
                      opacity 200ms ease;
        }
        .${id}:hover {
          border-radius: 12px;
          border-color: ${v.fill};
        }
        .${id}:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }
        .${id}:active:not(:disabled) { transform: scale(0.95); }

        .${id} .fa-l {
          position: absolute;
          left: -2rem;
          z-index: 9;
          display: flex;
          transition: left 800ms cubic-bezier(0.34,1.56,0.64,1);
        }
        .${id}:not(:disabled):hover .fa-l { left: 1rem; }

        .${id} .fa-txt {
          position: relative;
          z-index: 1;
          transition: transform 800ms ease-out;
        }
        .${id}:not(:disabled):hover .fa-txt { transform: translateX(0.6rem); }

        .${id} .fa-circle {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 1rem; height: 1rem;
          border-radius: 50%;
          background: ${v.fill};
          opacity: 0;
          z-index: 0;
          pointer-events: none;
          transition: width 800ms cubic-bezier(0.19,1,0.22,1),
                      height 800ms cubic-bezier(0.19,1,0.22,1),
                      opacity 800ms cubic-bezier(0.19,1,0.22,1);
        }
        .${id}:not(:disabled):hover .fa-circle {
          width: 240px; height: 240px; opacity: 1;
        }

        .${id} .fa-r {
          position: absolute;
          right: 1rem;
          z-index: 9;
          display: flex;
          transition: right 800ms cubic-bezier(0.34,1.56,0.64,1);
        }
        .${id}:not(:disabled):hover .fa-r { right: -2rem; }
      `}</style>

      <button className={id} type={type} disabled={disabled}>
        <span className="fa-l"><Arrow color={v.text} /></span>
        <span className="fa-txt">{text}</span>
        <span className="fa-circle" />
        <span className="fa-r"><Arrow color={v.text} /></span>
      </button>
    </>
  );
}
