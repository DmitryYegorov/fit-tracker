import { useState, useEffect, useRef } from "react";
import * as Haptics from "expo-haptics";

export function useRestTimer() {
  const [isActive, setIsActive] = useState(false);
  const [remaining, setRemaining] = useState(60);
  const endTimeRef = useRef<number | null>(null);

  const startTimer = (seconds: number = 60) => {
    setRemaining(seconds);
    endTimeRef.current = Date.now() + seconds * 1000;
    setIsActive(true);
  };

  const stopTimer = () => {
    setIsActive(false);
    endTimeRef.current = null;
    setRemaining(60);
  };

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      if (!endTimeRef.current) return;

      const now = Date.now();
      const diff = Math.ceil((endTimeRef.current - now) / 1000);

      if (diff <= 0) {
        stopTimer();
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        setRemaining(diff);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isActive]);

  return { isActive, remaining, startTimer, stopTimer };
}
