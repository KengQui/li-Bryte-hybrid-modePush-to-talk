import { ChevronRightIcon, MessageSquareIcon, SearchIcon } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const shortcutsData = [
  {
    icon: "/figmaAssets/dark.svg",
    iconBg: "/figmaAssets/dark.svg",
    label: "Time off",
    hasAccent: true,
  },
  {
    icon: "/figmaAssets/light-3.svg",
    iconBg: "/figmaAssets/dark-4.svg",
    label: "Directory",
    hasAccent: false,
  },
  {
    icon: "/figmaAssets/light-1.svg",
    iconBg: "/figmaAssets/dark-5.svg",
    label: "Org chart",
    hasAccent: false,
  },
  {
    icon: "/figmaAssets/light-2.svg",
    iconBg: "/figmaAssets/dark-2.svg",
    label: "Benefits",
    hasAccent: false,
  },
  {
    icon: "/figmaAssets/dark-1.svg",
    iconBg: "/figmaAssets/dark-1.svg",
    label: "Pay overview",
    hasAccent: true,
  },
  {
    icon: "/figmaAssets/light.svg",
    iconBg: "/figmaAssets/dark-3.svg",
    label: "Goals",
    hasAccent: false,
  },
];

const forYouCards = [
  {
    label: "Last pay • Sep 1",
    value: "$2,712.31",
    valueColor: "text-badgegreen",
    action: "View details",
    hasIcon: true,
  },
  {
    label: "Actual hours",
    value: "120.0230",
    valueColor: "text-text-colortexthighemphasisonlight",
    description: "out of 80 hrs for this pay period",
    action: "View timecard",
    hasIcon: false,
  },
  {
    label: "Next time off",
    value: "Sept 12 -\nOct 24",
    valueColor: "text-text-colortexthighemphasisonlight",
    description: "142 hrs of Vacation",
    action: "New request",
    hasIcon: true,
    iconSrc: "/figmaAssets/icon-3.svg",
  },
  {
    label: "Next upcoming event",
    value: "Sept 12 -\nOct 24",
    valueColor: "text-text-colortexthighemphasisonlight",
    description: "112 hrs of vacation",
    action: "Request time off",
    hasIcon: false,
  },
];

const carouselIndicators = Array(9).fill(null);

interface DashboardContentSectionProps {
  visitIndex: number;
}

export const DashboardContentSection = ({ visitIndex }: DashboardContentSectionProps): JSX.Element => {
  return (
    <section className="flex flex-col w-full items-start gap-[27px] px-4 py-3">
      <header className="flex w-full items-center justify-between pb-4 sticky top-0 bg-surfacesurfacelight z-10">
        <div className="flex items-center gap-2">
          <Avatar className="w-10 h-10 rounded-xl border-2 border-white">
            <AvatarImage src="/figmaAssets/avatar.png" alt="User avatar" />
            <AvatarFallback>NN</AvatarFallback>
          </Avatar>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
          >
            <MessageSquareIcon className="w-6 h-6" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
          >
            <SearchIcon className="w-6 h-6" />
          </Button>
        </div>
      </header>

      <div className="w-full">
        <h1 className="font-[number:var(--heading-heading-md-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--heading-heading-md-font-size)] tracking-[var(--heading-heading-md-letter-spacing)] leading-[var(--heading-heading-md-line-height)] font-heading-heading-md [font-style:var(--heading-heading-md-font-style)]">
          Good morning, Nina
        </h1>
      </div>

      <div className="flex flex-col items-start gap-2 w-full">
        <h2 className="font-[number:var(--heading-heading-xs-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--heading-heading-xs-font-size)] tracking-[var(--heading-heading-xs-letter-spacing)] leading-[var(--heading-heading-xs-line-height)] font-heading-heading-xs [font-style:var(--heading-heading-xs-font-style)]">
          Coming up
        </h2>

        <Card className="w-full bg-surfacesurfacelight rounded-2xl border-none overflow-hidden">
          <div className="relative">
            <div className="absolute inset-0 bg-surfacesurfacelightdarker rounded-2xl overflow-hidden">
              <div className="absolute w-full left-0 bottom-0 h-1 bg-[#78cfb8]" />
              <div className="absolute w-full h-[calc(100%_-_4px)] top-0 left-0 bg-[#13352c] opacity-60" />
            </div>

            <CardContent className="relative p-6 flex flex-col gap-2">
              <div className="flex flex-col gap-4">
                <div className="font-semibold text-text-colortexthighemphasisonlight text-base tracking-[-0.55px] leading-5 [font-family:'DM_Sans',Helvetica]">
                  Your shift starts at 8:30 am
                </div>

                <div className="flex items-center justify-between w-full">
                  <div className="flex flex-col gap-1 flex-1">
                    <div className="font-[number:var(--data-sm-mid-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--data-sm-mid-font-size)] tracking-[var(--data-sm-mid-letter-spacing)] leading-[var(--data-sm-mid-line-height)] font-data-sm-mid [font-style:var(--data-sm-mid-font-style)]">
                      Last punch
                    </div>
                    <div className="font-[number:var(--data-md-high-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--data-md-high-font-size)] tracking-[var(--data-md-high-letter-spacing)] leading-[var(--data-md-high-line-height)] font-data-md-high [font-style:var(--data-md-high-font-style)]">
                      Yesterday at 5:50 pm
                    </div>
                  </div>

                  <Button className="h-auto min-w-[100px] bg-[#0e3b35] hover:bg-[#0e3b35]/90 text-white rounded-full px-4 py-1.5">
                    <span className="font-[number:var(--button-md-enabled-font-weight)] text-[length:var(--button-md-enabled-font-size)] tracking-[var(--button-md-enabled-letter-spacing)] leading-[var(--button-md-enabled-line-height)] font-button-md-enabled [font-style:var(--button-md-enabled-font-style)]">
                      Go to punch
                    </span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>
      </div>

      <div className="flex flex-col items-start gap-2 w-full relative">
        <h2 className="font-[number:var(--heading-heading-xs-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--heading-heading-xs-font-size)] tracking-[var(--heading-heading-xs-letter-spacing)] leading-[var(--heading-heading-xs-line-height)] font-heading-heading-xs [font-style:var(--heading-heading-xs-font-style)]">
          Shortcuts
        </h2>

        <div className="grid grid-cols-2 gap-2 w-full">
          {shortcutsData.map((shortcut, index) => (
            <Card
              key={index}
              className="flex items-center bg-white rounded-2xl border border-[#0000001a] overflow-hidden cursor-pointer hover:bg-gray-50 transition-colors"
            >
              <CardContent className="flex items-center w-full p-0">
                <div className="flex items-center justify-center p-2">
                  <div className="flex items-center gap-2 p-2 bg-surfacesurfacelightdarker rounded-xl">
                    <div className="relative w-6 h-6">
                      {shortcut.hasAccent && index === 0 && (
                        <div className="absolute w-[30.00%] h-[30.00%] top-[17.45%] left-[52.50%] bg-illustrative-iconteal-light rounded-[3.6px]" />
                      )}
                      {shortcut.hasAccent && index === 4 && (
                        <div className="absolute w-[20.00%] h-[20.00%] top-[10.06%] left-[35.00%] bg-illustrative-iconteal-light rounded-[2.4px]" />
                      )}
                      <img
                        className="absolute w-[72.51%] h-[70.00%] top-[14.95%] left-[14.99%]"
                        alt={shortcut.label}
                        src={shortcut.iconBg}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center flex-1 pl-2 pr-4 py-[19px]">
                  <span className="font-data-xs-mid font-[number:var(--data-xs-mid-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--data-xs-mid-font-size)] tracking-[var(--data-xs-mid-letter-spacing)] leading-[var(--data-xs-mid-line-height)] [font-style:var(--data-xs-mid-font-style)]">
                    {shortcut.label}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button variant="ghost" className="h-auto px-2 py-1.5 rounded-full">
          <span className="font-[number:var(--button-md-enabled-font-weight)] text-actiontextactionenabled text-[length:var(--button-md-enabled-font-size)] tracking-[var(--button-md-enabled-letter-spacing)] leading-[var(--button-md-enabled-line-height)] font-button-md-enabled [font-style:var(--button-md-enabled-font-style)]">
            View all (11)
          </span>
          <ChevronRightIcon className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex flex-col items-start gap-2 w-full">
        <h2 className="font-[number:var(--heading-heading-xs-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--heading-heading-xs-font-size)] tracking-[var(--heading-heading-xs-letter-spacing)] leading-[var(--heading-heading-xs-line-height)] font-heading-heading-xs [font-style:var(--heading-heading-xs-font-style)]">
          For you
        </h2>

        <div className="flex flex-wrap gap-2 w-full">
          {forYouCards.map((card, index) => (
            <Card
              key={index}
              className="w-[calc(50%-4px)] bg-surfacesurfacelight rounded-2xl border border-[#00000026]"
            >
              <CardContent className="flex flex-col justify-between p-6 h-[173px]">
                <div className="flex flex-col gap-1">
                  <div className="font-[number:var(--data-xs-mid-font-weight)] text-text-colortexthighemphasisonlight text-[length:var(--data-xs-mid-font-size)] tracking-[var(--data-xs-mid-letter-spacing)] leading-[var(--data-xs-mid-line-height)] font-data-xs-mid [font-style:var(--data-xs-mid-font-style)] pb-3">
                    {card.label}
                  </div>

                  <div className="flex items-center gap-1">
                    <div className="flex-1">
                      <div
                        className={`font-[number:var(--heading-heading-sm-font-weight)] ${card.valueColor} text-[length:var(--heading-heading-sm-font-size)] tracking-[var(--heading-heading-sm-letter-spacing)] leading-[var(--heading-heading-sm-line-height)] font-heading-heading-sm [font-style:var(--heading-heading-sm-font-style)] whitespace-pre-line`}
                      >
                        {card.value}
                      </div>
                    </div>

                    {card.hasIcon && index === 0 && (
                      <div className="flex w-[41.1px] h-10 items-center justify-center p-2 rounded-full">
                        <img
                          className="w-6 h-6"
                          alt="Icon"
                          src="/figmaAssets/icon-1.svg"
                        />
                      </div>
                    )}
                  </div>

                  {card.description && (
                    <div className="font-[number:var(--data-xs-low-font-weight)] text-text-colortextlowemphasisonlight text-[length:var(--data-xs-low-font-size)] tracking-[var(--data-xs-low-letter-spacing)] leading-[var(--data-xs-low-line-height)] font-data-xs-low [font-style:var(--data-xs-low-font-style)]">
                      {card.description}
                    </div>
                  )}
                </div>

                <div className="flex items-center pt-2 relative">
                  <Button
                    variant="link"
                    className="h-auto p-0 text-actiontextactionenabled"
                  >
                    <span className="font-normal text-sm tracking-[0.15px] leading-5 [font-family:'DM_Sans',Helvetica]">
                      {card.action}
                    </span>
                    <ChevronRightIcon className="w-4 h-4" />
                  </Button>

                  {card.hasIcon && index === 2 && (
                    <div className="absolute top-[-3px] right-0 flex w-[41px] h-10 items-center justify-center p-2 rounded-full">
                      <img className="w-4 h-4" alt="Icon" src={card.iconSrc} />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="w-full">
        <h2 className="font-heading-heading-xs font-[number:var(--heading-heading-xs-font-weight)] text-black text-[length:var(--heading-heading-xs-font-size)] tracking-[var(--heading-heading-xs-letter-spacing)] leading-[var(--heading-heading-xs-line-height)] [font-style:var(--heading-heading-xs-font-style)] mb-4">
          What&apos;s happening
        </h2>

        <div className="overflow-x-auto -mx-4 px-4">
          <div className="flex gap-[13px] min-w-max">
            <Card className="w-[328px] bg-surfacesurfacelight rounded-2xl border border-[#00000026] overflow-hidden">
              <CardContent className="flex p-0 h-[137px]">
                <img
                  className="w-[123px] h-full object-cover rounded-l-2xl"
                  alt="News"
                  src="/figmaAssets/rectangle-5114.png"
                />

                <div className="flex flex-col justify-between p-4 flex-1">
                  <div className="flex flex-col gap-[3px]">
                    <div className="font-data-xs-mid font-[number:var(--data-xs-mid-font-weight)] text-text-colortextlowemphasisonlight text-[length:var(--data-xs-mid-font-size)] tracking-[var(--data-xs-mid-letter-spacing)] leading-[var(--data-xs-mid-line-height)] [font-style:var(--data-xs-mid-font-style)]">
                      News
                    </div>
                    <div className="font-data-md-high font-[number:var(--data-md-high-font-weight)] text-black text-[length:var(--data-md-high-font-size)] tracking-[var(--data-md-high-letter-spacing)] leading-[var(--data-md-high-line-height)] [font-style:var(--data-md-high-font-style)]">
                      Great Week in India!
                    </div>
                    <div className="font-data-xs-mid text-[length:var(--data-xs-mid-font-size)] tracking-[var(--data-xs-mid-letter-spacing)] leading-[var(--data-xs-mid-line-height)] font-[number:var(--data-xs-mid-font-weight)] text-text-colortextlowemphasisonlight [font-style:var(--data-xs-mid-font-style)]">
                      8 Sept • 11:05 AM
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      className="h-auto px-2 py-1.5 rounded-full"
                    >
                      <img
                        className="w-6 h-6"
                        alt="Like"
                        src="/figmaAssets/default-emphasis-icon.svg"
                      />
                      <span className="font-[number:var(--button-md-monochrome-font-weight)] text-action-monochromeenabledonlight text-[length:var(--button-md-monochrome-font-size)] tracking-[var(--button-md-monochrome-letter-spacing)] leading-[var(--button-md-monochrome-line-height)] font-button-md-monochrome [font-style:var(--button-md-monochrome-font-style)]">
                        10
                      </span>
                    </Button>

                    <Button
                      variant="ghost"
                      className="h-auto px-2 py-1.5 rounded-full"
                    >
                      <img
                        className="w-6 h-6"
                        alt="Comment"
                        src="/figmaAssets/icon-8.svg"
                      />
                      <span className="font-[number:var(--button-md-monochrome-font-weight)] text-action-monochromeenabledonlight text-[length:var(--button-md-monochrome-font-size)] tracking-[var(--button-md-monochrome-letter-spacing)] leading-[var(--button-md-monochrome-line-height)] font-button-md-monochrome [font-style:var(--button-md-monochrome-font-style)]">
                        3
                      </span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="w-[332px] bg-surfacesurfacelight rounded-2xl border border-[#00000026] overflow-hidden">
              <CardContent className="flex p-0 h-[130px]">
                <img
                  className="w-[89px] h-full object-cover rounded-l-2xl"
                  alt="Poll"
                  src="/figmaAssets/rectangle-5114-1.png"
                />

                <div className="flex flex-col justify-center px-4 flex-1">
                  <div className="flex flex-col gap-[3px]">
                    <div className="font-copy-xs font-[number:var(--copy-xs-font-weight)] text-text-colortextlowemphasisonlight text-[length:var(--copy-xs-font-size)] tracking-[var(--copy-xs-letter-spacing)] leading-[var(--copy-xs-line-height)] [font-style:var(--copy-xs-font-style)]">
                      Poll
                    </div>
                    <div className="font-heading-heading-2xs font-[number:var(--heading-heading-2xs-font-weight)] text-black text-[length:var(--heading-heading-2xs-font-size)] tracking-[var(--heading-heading-2xs-letter-spacing)] leading-[var(--heading-heading-2xs-line-height)] [font-style:var(--heading-heading-2xs-font-style)]">
                      Cutest pet contest
                    </div>
                    <div className="font-copy-sm text-[length:var(--copy-sm-font-size)] tracking-[var(--copy-sm-letter-spacing)] leading-[var(--copy-sm-line-height)] font-[number:var(--copy-sm-font-weight)] text-text-colortextlowemphasisonlight [font-style:var(--copy-sm-font-style)]">
                      5 Sept • 8:12 AM
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
          >
            <ChevronRightIcon className="w-6 h-6 rotate-180" />
          </Button>

          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-accent-icondark rounded-md" />
            {carouselIndicators.map((_, index) => (
              <div
                key={index}
                className="w-2 h-2 bg-action-monochromelowemphasisenabledonlight rounded"
              />
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full"
          >
            <ChevronRightIcon className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </section>
  );
};
