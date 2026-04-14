import { useLocation } from "wouter";

export const Landing = (): JSX.Element => {
  const [, setLocation] = useLocation();

  const clearChatState = () => {
    sessionStorage.removeItem('bryteActiveChatState');
    sessionStorage.removeItem('bryteTimecardMessages');
    sessionStorage.removeItem('bryteTimecardStep');
    sessionStorage.removeItem('bryteChatMessages');
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="relative w-[375px] h-[812px] bg-white overflow-hidden rounded-[48px] flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-8 gap-6">
          <div className="flex flex-col items-center gap-3 w-full">
            <button
              onClick={() => { clearChatState(); setLocation('/chat?visit=4&hybrid=true'); }}
              className="w-full h-[56px] rounded-[16px] flex items-center justify-center border-2 border-[#94259c] cursor-pointer hover:bg-[#94259c]/5 transition-colors"
              data-testid="button-hybrid-mode"
            >
              <span className="font-['DM_Sans',sans-serif] font-semibold text-[16px] text-[#94259c] tracking-[-0.3px]">
                Start
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
