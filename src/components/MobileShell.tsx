import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';

interface MobileShellProps {
  children: React.ReactNode;
  toast?: string | null;
}

export const MobileShell: React.FC<MobileShellProps> = ({ children, toast }) => {
  return (
    <div className="min-h-screen w-full bg-[#dce8dc] flex justify-center items-start sm:py-4">
      <div className="w-full max-w-[430px] min-h-screen sm:min-h-[844px] sm:max-h-[900px] sm:rounded-[34px] bg-[#F4F9F4] relative shadow-2xl overflow-hidden flex flex-col border border-emerald-950/10">
        {/* Android Status Bar */}
        <div className="h-7 px-5 flex items-center justify-between text-[11px] font-semibold text-white bg-[#14532D] z-30 shrink-0 select-none">
          <span>09:41</span>
          <div className="flex items-center gap-1.5">
            <Signal className="w-3.5 h-3.5" />
            <Wifi className="w-3.5 h-3.5" />
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Main Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar relative flex flex-col">
          {children}
        </div>

        {/* Floating Toast */}
        {toast && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 w-[88%] max-w-[360px] pointer-events-none">
            <div className="bg-[#14532D] text-white text-xs font-semibold px-4 py-3 rounded-2xl shadow-xl border border-lime-400/30 text-center animate-fade-in">
              {toast}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
