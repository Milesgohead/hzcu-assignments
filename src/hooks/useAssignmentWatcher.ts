import { useState, useEffect, useCallback, useRef } from 'react';
import { notificationService } from '../lib/notificationService';
import {
  loadWatchState,
  saveWatchState,
  findNewAssignments,
} from '../lib/storageService';
import type { Assignment } from '../types/assignment';

export interface WatcherState {
  newAssignments: Assignment[];
  hasNewAssignments: boolean;
  isFirstVisit: boolean;
  isChecking: boolean;
  lastCheckTime: Date | null;
  notificationEnabled: boolean;
  notificationDenied: boolean;
  dismissNewAlerts: () => void;
  enableNotifications: () => Promise<boolean>;
  manualCheck: () => void;
}

export function useAssignmentWatcher(
  assignments: Assignment[]
): WatcherState {
  const [newAssignments, setNewAssignments] = useState<Assignment[]>([]);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [lastCheckTime, setLastCheckTime] = useState<Date | null>(null);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [notifDenied, setNotifDenied] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const checkedRef = useRef(false);

  // Check permission status on mount
  useEffect(() => {
    const perm = notificationService.getPermission();
    setNotifEnabled(perm === 'granted');
    setNotifDenied(perm === 'denied');
  }, []);

  // Core detection logic
  const detectNewAssignments = useCallback(
    (currentAssignments: Assignment[], silent = false) => {
      setIsChecking(true);

      const state = loadWatchState();

      // First visit - no previous state
      if (!state) {
        setIsFirstVisit(true);
        saveWatchState(currentAssignments);
        setLastCheckTime(new Date());
        setIsChecking(false);
        return;
      }

      setIsFirstVisit(false);
      const knownIds = state.knownAssignmentIds;
      const found = findNewAssignments(currentAssignments, knownIds);

      if (found.length > 0) {
        setNewAssignments(found);

        // Send browser notification if enabled
        if (notificationService.hasPermission() && !silent) {
          found.forEach((a, i) => {
            setTimeout(() => {
              notificationService.sendAssignmentAlert(
                a.course,
                a.title,
                new Date(a.deadline).toLocaleString('zh-CN', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              );
            }, i * 500);
          });
        }
      }

      // Always save current state
      saveWatchState(currentAssignments);
      setLastCheckTime(new Date());
      setIsChecking(false);
    },
    []
  );

  // Initial check on mount
  useEffect(() => {
    if (checkedRef.current) return;
    checkedRef.current = true;

    // Small delay to let page render first
    const timer = setTimeout(() => {
      detectNewAssignments(assignments, false);
    }, 800);

    return () => clearTimeout(timer);
  }, [assignments, detectNewAssignments]);

  // Periodic check every 30 minutes (only when page is visible)
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      if (document.visibilityState === 'visible') {
        detectNewAssignments(assignments, false);
      }
    }, 30 * 60 * 1000); // 30 minutes

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [assignments, detectNewAssignments]);

  // Also check when tab becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        detectNewAssignments(assignments, true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [assignments, detectNewAssignments]);

  const dismissNewAlerts = useCallback(() => {
    setNewAssignments([]);
  }, []);

  const enableNotifications = useCallback(async (): Promise<boolean> => {
    const granted = await notificationService.requestPermission();
    setNotifEnabled(granted);
    setNotifDenied(notificationService.isDenied());

    if (granted) {
      // Send a test notification
      notificationService.send({
        title: '✅ 通知已开启',
        body: '有新的作业时你会收到桌面通知提醒',
        tag: 'test-notification',
      });
    }

    return granted;
  }, []);

  const manualCheck = useCallback(() => {
    setNewAssignments([]);
    detectNewAssignments(assignments, false);
  }, [assignments, detectNewAssignments]);

  return {
    newAssignments,
    hasNewAssignments: newAssignments.length > 0,
    isFirstVisit,
    isChecking,
    lastCheckTime,
    notificationEnabled: notifEnabled,
    notificationDenied: notifDenied,
    dismissNewAlerts,
    enableNotifications,
    manualCheck,
  };
}
