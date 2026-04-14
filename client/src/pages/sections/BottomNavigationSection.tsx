import {
  BellIcon,
  DollarSignIcon,
  HomeIcon,
  MenuIcon,
  RssIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

const imgBryteLogo = "/images/bryte-logo.svg";
const imgVoiceButton = "/images/voice-mode.svg";

const navigationItems = [
  {
    icon: HomeIcon,
    label: "Home",
    isActive: true,
    badge: null,
  },
  {
    icon: BellIcon,
    label: "Inbox",
    isActive: false,
    badge: 3,
  },
  {
    icon: DollarSignIcon,
    label: "Pay",
    isActive: false,
    badge: null,
  },
  {
    icon: RssIcon,
    label: "Feed",
    isActive: false,
    badge: null,
  },
  {
    icon: MenuIcon,
    label: "Menu",
    isActive: false,
    badge: null,
  },
];

const playClickSound = () => {
  const audio = new Audio('/sounds/click.mp3');
  audio.volume = 0.5;
  audio.play().catch(() => {});
};

interface BottomNavigationProps {
  hidePrompt?: boolean;
  onPromptClick?: () => void;
  onVoiceClick?: () => void;
}

export const BottomNavigationSection = ({ hidePrompt = false, onPromptClick, onVoiceClick }: BottomNavigationProps): JSX.Element => {
  const [, setLocation] = useLocation();

  const handleVoiceButtonClick = () => {
    playClickSound();
    if (onVoiceClick) {
      onVoiceClick();
    } else {
      const visitCount = parseInt(localStorage.getItem('bryteVisitCount') || '1', 10);
      setLocation(`/chat?mode=voice&visit=${visitCount}`);
    }
  };

  const handlePromptClick = () => {
    if (onPromptClick) {
      onPromptClick();
    } else {
      const visitCount = parseInt(localStorage.getItem('bryteVisitCount') || '1', 10);
      setLocation(`/chat?mode=keypad&visit=${visitCount}`);
    }
  };

  return (
    <footer className="flex flex-col w-full items-start">
      {!hidePrompt && (
      <div className="flex flex-col items-start gap-2.5 pt-1 pb-4 px-3 w-full bg-white">
        <div className="flex w-full max-w-[351px] h-12 items-center gap-2.5 pl-1.5 pr-2 py-1 bg-white rounded-xl border border-solid border-[rgba(0,0,0,0.15)] shadow-[0px_1px_6px_0px_rgba(96,70,125,0.1),0px_8px_10px_0px_rgba(78,62,95,0.05)]">
          <div 
            className="flex items-center gap-0.5 flex-1 cursor-pointer"
            onClick={handlePromptClick}
            data-testid="link-bryte-prompt"
          >
            <div className="flex items-center p-2 rounded-[50px]">
              <div className="relative w-6 h-6">
                <img 
                  alt="Bryte" 
                  className="absolute inset-[3.91%] w-[92.18%] h-[92.18%]" 
                  src={imgBryteLogo} 
                />
              </div>
            </div>

            <span className="flex-1 font-['DM_Sans',sans-serif] font-normal text-base text-[rgba(0,0,0,0.6)] tracking-[0.15px] leading-6">
              Search or ask Bryte
            </span>
          </div>

          <div className="bg-white flex items-center shrink-0">
            <button 
              onClick={handleVoiceButtonClick}
              className="flex items-center justify-center w-9 h-9 rounded-full bg-[linear-gradient(135deg,#94259c_0%,#5b1987_74%)] cursor-pointer hover:opacity-90 transition-opacity"
            >
              <div className="relative w-6 h-6">
                <div className="absolute inset-[16.67%_0]">
                  <img 
                    alt="Voice mode" 
                    className="block max-w-none w-full h-full" 
                    src={imgVoiceButton} 
                  />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
      )}

      <nav className="flex flex-col items-start w-full">
        <div className="flex h-[62px] items-center justify-center w-full relative border-t border-borderborderlowemphasisonlight">
          {navigationItems.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <button
                key={index}
                className="flex flex-col justify-center items-center gap-0.5 px-4 py-2.5 flex-1 relative rounded-[0px_0px_6px_6px] hover:bg-surfacesurfacelightdarker transition-colors"
              >
                <div className="inline-flex items-center relative">
                  {item.badge !== null ? (
                    <div className="relative">
                      <IconComponent
                        className={`w-6 h-6 ${
                          item.isActive
                            ? "text-text-colortexthighemphasisonlight"
                            : "text-text-colortextlowemphasisonlight"
                        }`}
                      />
                      <Badge
                        variant="destructive"
                        className="absolute -top-1.5 left-3.5 min-w-5 h-auto px-1 py-1 bg-badgeimportant text-surfacesurfacelight font-data-xs-condensed-high font-[number:var(--data-xs-condensed-high-font-weight)] text-[length:var(--data-xs-condensed-high-font-size)] tracking-[var(--data-xs-condensed-high-letter-spacing)] leading-[var(--data-xs-condensed-high-line-height)] [font-style:var(--data-xs-condensed-high-font-style)] rounded-[10px]"
                      >
                        {item.badge}
                      </Badge>
                    </div>
                  ) : (
                    <IconComponent
                      className={`w-6 h-6 ${
                        item.isActive
                          ? "text-text-colortexthighemphasisonlight"
                          : "text-text-colortextlowemphasisonlight"
                      }`}
                    />
                  )}
                </div>

                <span
                  className={`w-fit font-heading-tab-heading font-[number:var(--heading-tab-heading-font-weight)] text-[length:var(--heading-tab-heading-font-size)] text-center tracking-[var(--heading-tab-heading-letter-spacing)] leading-[var(--heading-tab-heading-line-height)] whitespace-nowrap [font-style:var(--heading-tab-heading-font-style)] ${
                    item.isActive
                      ? "text-text-colortexthighemphasisonlight"
                      : "text-text-colortextlowemphasisonlight"
                  }`}
                >
                  {item.label}
                </span>

                {item.isActive && (
                  <div className="absolute top-0 left-0 w-full h-1 px-1">
                    <div className="w-full h-1 bg-brandbrand rounded-[3px]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="w-full h-[21px] bg-white" />
      </nav>
    </footer>
  );
};
