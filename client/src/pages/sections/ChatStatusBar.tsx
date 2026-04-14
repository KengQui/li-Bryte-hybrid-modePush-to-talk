import { Signal, Wifi, BatteryFull } from "lucide-react";

export const ChatStatusBar = (): JSX.Element => {
  return (
    <div className="absolute top-0 left-0 right-0 h-[50px] flex flex-col items-start pt-[21px] z-10">
      <div className="flex items-center justify-between w-full">
        <div className="flex flex-1 items-center justify-center pl-4 pr-1.5">
          <p className="font-['SF_Pro',sans-serif] font-semibold text-[17px] leading-[22px] text-black text-center">
            9:41
          </p>
        </div>
        <div className="w-[124px] h-[10px] shrink-0" />
        <div className="flex flex-1 items-center justify-center gap-[7px] pl-1.5 pr-4">
          <Signal className="w-[17px] h-[12px] text-black shrink-0" />
          <Wifi className="w-[17px] h-[12px] text-black shrink-0" />
          <BatteryFull className="w-[27px] h-[13px] text-black shrink-0" />
        </div>
      </div>
    </div>
  );
};
