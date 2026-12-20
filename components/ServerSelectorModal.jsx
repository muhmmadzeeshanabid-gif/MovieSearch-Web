import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, AudioLines } from "lucide-react";
import { SERVERS_LIST } from "@/lib/servers";

export default function ServerSelectorModal({
  open,
  activeServer,
  onSelectServer,
  onClose,
}) {
  if (!open) return null;

  return (
    <AnimatePresence>
      {open && (
        /* Server Cards Dropdown Box - Perfectly centered under top button with no side clipping or screen blur */
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.15 }}
          className="w-full mt-1.5 rounded-2xl border border-white/20 bg-[#0b0c13] p-2.5 sm:p-3.5 shadow-2xl shadow-black/95 flex flex-col z-50 pointer-events-auto"
        >
          
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5 max-h-[65vh] overflow-y-auto no-scrollbar p-0.5">
            {SERVERS_LIST.map((server) => {
              const isSelected = activeServer === server.id;

              return (
                <button
                  aria-pressed={isSelected}
                  key={server.id}
                  type="button"
                  onClick={() => {
                    onSelectServer(server.id);
                    onClose();
                  }}
                  className={`group relative flex items-center justify-start sm:flex-col sm:justify-center gap-2 sm:gap-1.5 rounded-xl sm:rounded-2xl py-2.5 px-3 sm:py-3 sm:px-2 text-left sm:text-center transition-all duration-200 cursor-pointer select-none ${
                    isSelected
                      ? "bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 border border-purple-300 text-white shadow-xl shadow-purple-600/40 scale-[1.01] z-10 font-bold"
                      : "bg-[#181a24] hover:bg-[#222533] border border-white/[0.07] text-white hover:border-purple-500/40 hover:-translate-y-0.5 hover:shadow-lg"
                  }`}
                >
                  {/* Flag Container with green checkmark badge overlay */}
                  <div className="relative flex items-center justify-center shrink-0">
                    {server.multiAudio ? <AudioLines className="w-5 h-5 text-emerald-300" /> : <>
                    <img
                      src={`https://flagcdn.com/w40/${server.country}.png`}
                      alt=""
                      className="h-4 sm:h-5 w-6 sm:w-8 object-cover rounded shadow-sm border border-black/30"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        if (e.currentTarget.nextSibling) {
                          e.currentTarget.nextSibling.style.display = "inline";
                        }
                      }}
                    />
                    <span className="hidden text-base sm:text-xl leading-none">{server.flag}</span></>}

                    {/* Selected Green Checkmark Circle */}
                    {isSelected && (
                      <div className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-emerald-500 border border-slate-900 text-white shadow-md">
                        <Check className="h-2 w-2 sm:h-2.5 sm:w-2.5 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  {/* Server Name */}
                  <span
                    className={`text-xs sm:text-xs font-bold tracking-wide truncate max-w-full ${
                      isSelected ? "text-white" : "text-zinc-200 group-hover:text-white"
                    }`}
                  >
                    {server.name}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
