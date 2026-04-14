import { BottomNavigationSection } from "./sections/BottomNavigationSection";
import { DashboardContentSection } from "./sections/DashboardContentSection";

export const Home = (): JSX.Element => {
  const visitCount = parseInt(localStorage.getItem('bryteVisitCount') || '1', 10);
  const visitIndex = visitCount <= 0 ? 0 : visitCount >= 4 ? 3 : visitCount - 1;

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="relative w-[375px] h-[812px] bg-surfacesurfacelight overflow-hidden flex flex-col rounded-[48px]">
        <header className="w-full h-[54px] bg-surfacesurfacelight flex items-center justify-between px-4 shrink-0 sticky top-0 z-10">
          <div className="w-[25%] flex items-center justify-start">
            <div className="[font-family:'SF_Pro-Semibold',Helvetica] font-normal text-text-colortexthighemphasisonlight text-[17px] text-center tracking-[0] leading-[22px] whitespace-nowrap">
              9:41
            </div>
          </div>

          <div className="flex-1" />

          <div className="w-[25%] flex items-center justify-end">
            <img
              className="h-[54px]"
              alt="Levels"
              src="/figmaAssets/levels.svg"
            />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <DashboardContentSection visitIndex={visitIndex} />
        </div>

        <div className="shrink-0 sticky bottom-0 z-10">
          <BottomNavigationSection />
        </div>
      </div>
    </div>
  );
};
