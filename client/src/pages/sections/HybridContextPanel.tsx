interface ScenarioProps {
  image: string;
  title: string;
  prompts: string[];
  onPromptClick: (prompt: string) => void;
}

const Scenario = ({ image, title, prompts, onPromptClick }: ScenarioProps): JSX.Element => (
  <div className="flex gap-3 items-start" data-testid={`card-scenario-${title.toLowerCase().replace(/\s+/g, '-')}`}>
    <div className="w-[95px] h-[143px] rounded-[6px] overflow-hidden shrink-0">
      <img src={image} alt={title} className="w-full h-full object-cover" />
    </div>
    <div className="flex flex-col gap-1 pt-0.5">
      <p className="font-['DM_Sans',sans-serif] font-semibold text-[13px] text-[rgba(0,0,0,0.85)] leading-[1.3] tracking-[-0.2px]">
        {title}
      </p>
      {prompts.map((prompt) => (
        <button
          key={prompt}
          onClick={() => onPromptClick(prompt)}
          className="font-['DM_Sans',sans-serif] font-normal text-[12px] text-[rgba(0,0,0,0.7)] leading-[1.4] text-left cursor-pointer hover:text-[#94259c] transition-colors"
          data-testid={`button-prompt-${prompt.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`}
        >
          "{prompt}"
        </button>
      ))}
    </div>
  </div>
);

const mariaScenarios = [
  {
    image: "/images/hybrid/car.png",
    title: "In Her Car (Driving to Work)",
    prompts: ["Tell me today's schedule.", "Am I close to overtime this week?"],
  },
  {
    image: "/images/hybrid/hallway.png",
    title: "Walking Into the Hospital (Hallway)",
    prompts: ["Do I have any open shift swaps?", "Clock me in."],
  },
  {
    image: "/images/hybrid/desk.png",
    title: "Sit at the Desk (Nurse Station)",
    prompts: ["Who hasn't clocked in yet on my team?"],
  },
  {
    image: "/images/hybrid/floor.png",
    title: "Hands Full on the Floor",
    prompts: ["Clock me out for lunch."],
  },
  {
    image: "/images/hybrid/exit.png",
    title: "End of Shift (Exiting Hospital)",
    prompts: ["Summarize my timecard.", "Did I hit overtime today?", "Sign off my timecard."],
  },
];

const markScenarios = [
  {
    image: "/images/hybrid/bus.png",
    title: "On the Bus (Hands full, headphone on)",
    prompts: ["What is my today's schedule?", "How many hours have I worked this week?", "Am I close to overtime?"],
  },
  {
    image: "/images/hybrid/restaurant.png",
    title: "Walking Into the Restaurant (Apron on, walking to kitchen)",
    prompts: ["Show me tonight's lineup.", "Who's on grill with me?", "Clock me in"],
  },
  {
    image: "/images/hybrid/prep.png",
    title: "During Prep (Noisy, hands busy)",
    prompts: ["When's my break scheduled?"],
  },
  {
    image: "/images/hybrid/breakroom.png",
    title: "Break Room (Sit on a chair)",
    prompts: ["Show me my last pay", "Why was my paycheck lower last week?"],
  },
  {
    image: "/images/hybrid/walkout.png",
    title: "End of Shift (Walking out, headphone on)",
    prompts: ["Summarize my timecard.", "Did I hit overtime today?", "Sign off my timecard."],
  },
];

interface HybridContextPanelProps {
  onPromptClick: (prompt: string) => void;
  isTwoModes?: boolean;
}

const personaData = {
  maria: {
    name: "Maria",
    role: "Registered Nurse",
    workplace: "Large hospital",
    shift: "7:00 AM – 7:00 PM",
  },
  mark: {
    name: "Mark",
    role: "Line Cook",
    workplace: "Busy downtown restaurant",
    shift: "3:00 PM – 11:00 PM",
  },
};

export const HybridContextPanel = ({ onPromptClick, isTwoModes = false }: HybridContextPanelProps): JSX.Element => {
  const persona = isTwoModes ? personaData.mark : personaData.maria;
  const scenarios = isTwoModes ? markScenarios : mariaScenarios;

  return (
    <div
      className="w-[400px] shrink-0 bg-white rounded-[16px] shadow-sm border border-[rgba(0,0,0,0.06)] overflow-y-auto"
      style={{ maxHeight: '812px' }}
      data-testid="panel-hybrid-context"
    >
      <div className="px-4 py-4 flex flex-col gap-4">
        <div className="flex flex-col gap-0.5">
          <p className="font-['DM_Sans',sans-serif] text-[14px] text-[rgba(0,0,0,0.95)] leading-[1.35] tracking-[-0.2px]">
            <span className="font-semibold">User: </span>
            <span className="font-normal">{persona.name}</span>
          </p>
          <p className="font-['DM_Sans',sans-serif] text-[13px] text-[rgba(0,0,0,0.75)] leading-[1.4] tracking-[-0.2px]">
            <span className="font-semibold">Role: </span>
            <span className="font-normal">{persona.role}</span>
          </p>
          <p className="font-['DM_Sans',sans-serif] text-[13px] text-[rgba(0,0,0,0.75)] leading-[1.4] tracking-[-0.2px]">
            <span className="font-semibold">Workplace: </span>
            <span className="font-normal">{persona.workplace}</span>
          </p>
          <p className="font-['DM_Sans',sans-serif] text-[13px] text-[rgba(0,0,0,0.75)] leading-[1.4] tracking-[-0.2px]">
            <span className="font-semibold">Shift: </span>
            <span className="font-normal">{persona.shift}</span>
          </p>
        </div>

        <div className="w-full h-px bg-[rgba(0,0,0,0.08)]" />

        <div className="flex flex-col gap-4">
          {scenarios.map((scenario) => (
            <Scenario
              key={scenario.title}
              image={scenario.image}
              title={scenario.title}
              prompts={scenario.prompts}
              onPromptClick={onPromptClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HybridContextPanel;
