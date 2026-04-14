import { useLocation } from "wouter";
import { useState } from "react";
import { ChatStatusBar } from "./sections/ChatStatusBar";

export const Clock = (): JSX.Element => {
  const [, setLocation] = useLocation();
  const [selectedTransfer, setSelectedTransfer] = useState("None");

  const handleBack = () => {
    const params = new URLSearchParams(window.location.search);
    const fromChat = params.get('fromChat');
    const visit = params.get('visit');
    if (fromChat === 'true' && visit) {
      setLocation(`/chat?visit=${visit}`);
    } else {
      setLocation('/chat');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="relative w-[375px] h-[812px] bg-white overflow-hidden rounded-[48px] flex flex-col">
        <ChatStatusBar />
        <div className="flex items-center px-5 pt-[56px] pb-3">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 cursor-pointer"
            data-testid="button-back-clock"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" fill="rgba(0,0,0,0.87)"/>
            </svg>
          </button>
          <span className="font-['DM_Sans',sans-serif] font-semibold text-[18px] text-[rgba(0,0,0,0.87)] ml-2" data-testid="text-clock-title">Clock</span>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <div className="mt-4 mb-1">
            <div className="flex items-center gap-2">
              <span className="font-['DM_Sans',sans-serif] text-[14px] text-[rgba(0,0,0,0.7)]" data-testid="text-last-punch">
                Last Punch: 11/20/2025 7:00 AM
              </span>
              <button className="w-[18px] h-[18px] rounded-full border border-[rgba(0,0,0,0.3)] flex items-center justify-center" data-testid="button-punch-info">
                <span className="text-[11px] text-[rgba(0,0,0,0.5)] font-medium">i</span>
              </button>
            </div>
          </div>

          <p className="font-['DM_Sans',sans-serif] text-[15px] text-[rgba(0,0,0,0.87)] mb-5" data-testid="text-punch-status">
            You are punched out.
          </p>

          <div className="relative w-full h-[90px] rounded-[12px] overflow-hidden mb-5" style={{ background: 'linear-gradient(135deg, #e8f4f8 0%, #d4eef6 50%, #c8e8f2 100%)' }}>
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 335 90" fill="none" preserveAspectRatio="xMidYMid slice">
              <circle cx="167" cy="120" r="80" stroke="#7ec8d4" strokeWidth="1" strokeDasharray="6 4" fill="none" opacity="0.5"/>
              <circle cx="167" cy="120" r="60" stroke="#a0d8e0" strokeWidth="0.5" strokeDasharray="4 4" fill="none" opacity="0.3"/>
            </svg>
            <div className="absolute left-4 bottom-3 flex items-end gap-0.5">
              <svg width="16" height="28" viewBox="0 0 16 28" fill="none">
                <circle cx="8" cy="5" r="4" fill="#d946a8"/>
                <path d="M8 10C5 10 3 13 3 16V24H6V19H10V24H13V16C13 13 11 10 8 10Z" fill="#d946a8"/>
              </svg>
            </div>
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-2">
              <span className="font-['DM_Sans',sans-serif] text-[14px] text-[#1a8a9e] font-medium" data-testid="text-where-punch">
                where can I punch?
              </span>
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <svg width="22" height="28" viewBox="0 0 22 28" fill="none">
                <path d="M11 2C7.13 2 4 5.13 4 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S9.62 6.5 11 6.5s2.5 1.12 2.5 2.5S12.38 11.5 11 11.5z" fill="#2d9e6e"/>
              </svg>
            </div>
          </div>

          <div className="flex items-stretch gap-2 mb-4">
            <div className="flex-1 border border-[rgba(0,0,0,0.2)] rounded-[8px] px-3 py-2.5">
              <span className="font-['DM_Sans',sans-serif] text-[11px] text-[rgba(0,0,0,0.5)] block leading-tight">Recent Transfers</span>
              <div className="flex items-center justify-between mt-0.5">
                <select
                  value={selectedTransfer}
                  onChange={(e) => setSelectedTransfer(e.target.value)}
                  className="font-['DM_Sans',sans-serif] text-[14px] text-[rgba(0,0,0,0.87)] bg-transparent border-none outline-none appearance-none w-full cursor-pointer"
                  data-testid="select-recent-transfers"
                >
                  <option value="None">None</option>
                </select>
                <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className="flex-shrink-0 ml-1">
                  <path d="M1 1.5L6 6.5L11 1.5" stroke="rgba(0,0,0,0.4)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <button className="w-[44px] border border-[rgba(0,0,0,0.2)] rounded-[8px] flex items-center justify-center" data-testid="button-transfer-info">
              <span className="text-[16px] text-[rgba(0,0,0,0.4)] font-medium">i</span>
            </button>
          </div>

          <div className="flex items-center justify-between mb-6">
            <button className="flex items-center gap-1.5 cursor-pointer" data-testid="button-add-transfer">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" stroke="#1a7ab5" strokeWidth="1.5" fill="none"/>
                <path d="M10 6V14M6 10H14" stroke="#1a7ab5" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <span className="font-['DM_Sans',sans-serif] text-[14px] text-[#1a7ab5] font-medium">Add Transfer</span>
            </button>
            <button className="flex items-center gap-1.5 cursor-pointer" data-testid="button-scan">
              <span className="font-['DM_Sans',sans-serif] text-[14px] text-[rgba(0,0,0,0.87)] font-medium">Scan</span>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="4" width="2" height="12" fill="rgba(0,0,0,0.7)"/>
                <rect x="5" y="4" width="1.5" height="12" fill="rgba(0,0,0,0.7)"/>
                <rect x="8" y="4" width="2.5" height="12" fill="rgba(0,0,0,0.7)"/>
                <rect x="12" y="4" width="1" height="12" fill="rgba(0,0,0,0.7)"/>
                <rect x="14.5" y="4" width="2" height="12" fill="rgba(0,0,0,0.7)"/>
                <rect x="17.5" y="4" width="1" height="12" fill="rgba(0,0,0,0.7)"/>
              </svg>
            </button>
          </div>

          <div className="flex flex-col gap-3">
            <button
              className="w-full py-3.5 rounded-[24px] font-['DM_Sans',sans-serif] text-[16px] font-semibold text-[#1a7ab5] cursor-pointer transition-colors hover:bg-[#d0e8f5]"
              style={{ backgroundColor: '#e0f0fa' }}
              data-testid="button-clock-in"
            >
              Clock In
            </button>
            <button
              className="w-full py-3.5 rounded-[24px] font-['DM_Sans',sans-serif] text-[16px] font-semibold text-[rgba(0,0,0,0.7)] cursor-pointer transition-colors hover:bg-[#e0e0e0]"
              style={{ backgroundColor: '#eaeaea' }}
              data-testid="button-clock-out"
            >
              Clock Out
            </button>
          </div>
        </div>

        <div className="h-[72px] border-t border-[rgba(0,0,0,0.08)] flex items-center justify-around px-2 flex-shrink-0 bg-white">
          <NavItem icon="home" label="Home" />
          <NavItem icon="inbox" label="Inbox" badge={28} />
          <NavItem icon="punch" label="Punch" active />
          <NavItem icon="feed" label="Feed" />
          <NavItem icon="more" label="More" />
        </div>
      </div>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, badge }: { icon: string; label: string; active?: boolean; badge?: number }) => {
  const color = active ? '#1a7ab5' : 'rgba(0,0,0,0.45)';
  const icons: Record<string, JSX.Element> = {
    home: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z" fill={color}/>
      </svg>
    ),
    inbox: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M18 8a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v10l4-3h8a2 2 0 0 0 2-2V8z" fill="none" stroke={color} strokeWidth="1.8"/>
        <path d="M5 18l3-2.25" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
    punch: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke={color} strokeWidth="1.8"/>
        <circle cx="12" cy="12" r="3" fill="none" stroke={color} strokeWidth="1.8"/>
        <path d="M12 9V7M12 17v-2M9 12H7M17 12h-2" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    feed: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke={color} strokeWidth="1.8"/>
        <path d="M8 8h8M8 12h5M8 16h8" stroke={color} strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    more: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M4 6h16M4 12h16M4 18h16" stroke={color} strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  };

  return (
    <div className="flex flex-col items-center gap-0.5 relative">
      <div className="relative">
        {icons[icon]}
        {badge && (
          <span className="absolute -top-1.5 -right-2.5 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1">
            {badge}
          </span>
        )}
      </div>
      <span className="font-['DM_Sans',sans-serif] text-[10px]" style={{ color }}>{label}</span>
      {active && <div className="absolute -bottom-2 w-8 h-[3px] bg-[#1a7ab5] rounded-full" />}
    </div>
  );
};

export default Clock;
