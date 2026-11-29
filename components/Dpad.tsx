"use client";

import type { TvKey } from "@/lib/tv/keys";
import { PressButton } from "./PressButton";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "./icons";

interface DpadProps {
  onKey: (key: TvKey) => void;
}

const arm = "absolute flex items-center justify-center text-zinc-200 hover:bg-zinc-700/60 active:bg-zinc-600 rounded-full";

export function Dpad({ onKey }: DpadProps) {
  return (
    <div className="relative mx-auto aspect-square w-72 max-w-full rounded-full bg-zinc-800 shadow-inner ring-1 ring-zinc-700">
      <PressButton label="Up" repeat onPress={() => onKey("UP")} className={`${arm} top-1 left-1/2 h-20 w-20 -translate-x-1/2`}>
        <ChevronUp />
      </PressButton>
      <PressButton label="Down" repeat onPress={() => onKey("DOWN")} className={`${arm} bottom-1 left-1/2 h-20 w-20 -translate-x-1/2`}>
        <ChevronDown />
      </PressButton>
      <PressButton label="Left" repeat onPress={() => onKey("LEFT")} className={`${arm} left-1 top-1/2 h-20 w-20 -translate-y-1/2`}>
        <ChevronLeft />
      </PressButton>
      <PressButton label="Right" repeat onPress={() => onKey("RIGHT")} className={`${arm} right-1 top-1/2 h-20 w-20 -translate-y-1/2`}>
        <ChevronRight />
      </PressButton>
      <PressButton
        label="OK"
        onPress={() => onKey("OK")}
        className="absolute top-1/2 left-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sky-600 text-lg font-bold text-white shadow-lg"
      >
        OK
      </PressButton>
    </div>
  );
}
