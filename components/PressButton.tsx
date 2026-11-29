"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { buzz } from "@/lib/client/haptics";

const REPEAT_DELAY_MS = 400;
const REPEAT_INTERVAL_MS = 130;

interface PressButtonProps {
  label: string;
  onPress: () => void;
  repeat?: boolean;
  className?: string;
  children: ReactNode;
}

export function PressButton({ label, onPress, repeat = false, className = "", children }: PressButtonProps) {
  const [down, setDown] = useState(false);
  const delayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const repeatTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const onPressRef = useRef(onPress);

  useEffect(() => {
    onPressRef.current = onPress;
  }, [onPress]);

  const stop = useCallback(() => {
    if (delayTimer.current) clearTimeout(delayTimer.current);
    if (repeatTimer.current) clearInterval(repeatTimer.current);
    delayTimer.current = null;
    repeatTimer.current = null;
    setDown(false);
  }, []);

  useEffect(() => stop, [stop]);

  const start = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDown(true);
    buzz();
    onPressRef.current();
    if (repeat) {
      delayTimer.current = setTimeout(() => {
        repeatTimer.current = setInterval(() => {
          buzz(6);
          onPressRef.current();
        }, REPEAT_INTERVAL_MS);
      }, REPEAT_DELAY_MS);
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
          event.preventDefault();
          onPressRef.current();
        }
      }}
      className={`touch-manipulation select-none transition-transform duration-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
        down ? "scale-90 brightness-125" : "scale-100"
      } ${className}`}
    >
      {children}
    </button>
  );
}
