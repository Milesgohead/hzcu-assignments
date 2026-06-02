import { useState, useEffect } from 'react';

interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  isExpired: boolean;
  progress: number;
  urgencyLevel: 'critical' | 'warning' | 'normal';
}

export function useCountdown(targetDate: string): CountdownResult {
  const calculateTimeLeft = (): CountdownResult => {
    const now = new Date().getTime();
    const target = new Date(targetDate).getTime();
    const totalMs = target - now;

    if (totalMs <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalMs: 0,
        isExpired: true,
        progress: 100,
        urgencyLevel: 'critical',
      };
    }

    const days = Math.floor(totalMs / (1000 * 60 * 60 * 24));
    const hours = Math.floor((totalMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((totalMs % (1000 * 60)) / 1000);

    // Calculate progress (assuming 14 days is max)
    const maxDays = 14;
    const elapsedDays = maxDays - days;
    const progress = Math.min(100, Math.max(0, (elapsedDays / maxDays) * 100));

    // Determine urgency level
    let urgencyLevel: 'critical' | 'warning' | 'normal';
    if (days <= 1) {
      urgencyLevel = 'critical';
    } else if (days <= 3) {
      urgencyLevel = 'warning';
    } else {
      urgencyLevel = 'normal';
    }

    return { days, hours, minutes, seconds, totalMs, isExpired: false, progress, urgencyLevel };
  };

  const [timeLeft, setTimeLeft] = useState<CountdownResult>(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
}

export function formatCountdownShort(countdown: CountdownResult): string {
  if (countdown.isExpired) return '已截止';
  
  const parts: string[] = [];
  if (countdown.days > 0) parts.push(`${countdown.days}天`);
  if (countdown.hours > 0) parts.push(`${countdown.hours}时`);
  if (countdown.minutes > 0) parts.push(`${countdown.minutes}分`);
  parts.push(`${countdown.seconds}秒`);
  
  return parts.join('');
}
