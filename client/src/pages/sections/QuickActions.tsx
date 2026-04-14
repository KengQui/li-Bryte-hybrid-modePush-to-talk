import { useState } from "react";

interface QuickActionsProps {
  onActionClick: (action: string) => void;
  onClockClick: () => void;
}

const QUICK_ACTIONS = [
  { label: "Clock", hasArrow: true, isClock: true },
  { label: "View my timecard", hasArrow: false, isClock: false },
  { label: "Find open shifts", hasArrow: false, isClock: false },
  { label: "Show my schedule", hasArrow: false, isClock: false },
  { label: "View my last pay", hasArrow: false, isClock: false },
  { label: "Request time off", hasArrow: false, isClock: false },
];

const ChevronDown = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none">
    <path d="M1 1L7 7L13 1" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ChevronUp = () => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none">
    <path d="M1 7L7 1L13 7" stroke="rgba(0,0,0,0.6)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export const QuickActions = ({ onActionClick, onClockClick }: QuickActionsProps): JSX.Element => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleChipClick = (action: typeof QUICK_ACTIONS[0]) => {
    if (action.isClock) {
      onClockClick();
    } else {
      onActionClick(action.label);
    }
    setIsExpanded(false);
  };

  const collapsedActions = QUICK_ACTIONS.slice(0, 2);
  const allActions = QUICK_ACTIONS;

  return (
    <>
      {isExpanded && (
        <div
          className="absolute inset-0 z-30"
          style={{ backgroundColor: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(4px)' }}
          onClick={() => setIsExpanded(false)}
          data-testid="overlay-quick-actions"
        />
      )}

      <div className="relative z-40 px-4 py-3">
        {isExpanded ? (
          <div className="flex flex-col gap-3 items-end pl-10">
            {allActions.map((action, index) => (
              <button
                key={action.label}
                onClick={() => handleChipClick(action)}
                className="bg-white border border-[rgba(0,0,0,0.15)] flex gap-2 items-center justify-center px-3 py-2 rounded-[16px] cursor-pointer hover:bg-gray-50 transition-colors animate-chip-in"
                style={{
                  minHeight: '34px',
                  minWidth: '32px',
                  animationDelay: `${index * 60}ms`,
                  animationFillMode: 'both',
                }}
                data-testid={`button-quick-action-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <span className="font-['DM_Sans',sans-serif] font-normal text-[14px] text-[rgba(0,0,0,0.95)] leading-[1.29]">
                  {action.label}
                </span>
                {action.hasArrow && (
                  <img src="/images/go-forward.svg" alt="" className="w-3 h-3 opacity-60" />
                )}
              </button>
            ))}
            <button
              onClick={() => setIsExpanded(false)}
              className="flex items-center justify-center p-1 rounded-full cursor-pointer hover:bg-gray-100 transition-colors"
              data-testid="button-close-quick-actions"
            >
              <img src="/images/close-icon.svg" alt="Close" className="w-[13px] h-[13px] opacity-65" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2 items-center justify-end">
            {collapsedActions.map((action) => (
              <button
                key={action.label}
                onClick={() => handleChipClick(action)}
                className="bg-white border border-[rgba(0,0,0,0.15)] flex gap-1.5 items-center justify-center px-3 py-2 rounded-[16px] cursor-pointer hover:bg-gray-50 transition-colors"
                style={{ minHeight: '34px' }}
                data-testid={`button-quick-action-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <span className="font-['DM_Sans',sans-serif] font-normal text-[14px] text-[rgba(0,0,0,0.95)] leading-[1.14]">
                  {action.label}
                </span>
                {action.hasArrow && (
                  <img src="/images/go-forward.svg" alt="" className="w-3 h-3 opacity-60" />
                )}
              </button>
            ))}
            <button
              onClick={() => setIsExpanded(true)}
              className="bg-white border border-[rgba(0,0,0,0.15)] flex items-center justify-center rounded-[16px] cursor-pointer hover:bg-gray-50 transition-colors"
              style={{ width: '34px', height: '34px' }}
              data-testid="button-expand-quick-actions"
            >
              <ChevronDown />
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default QuickActions;
