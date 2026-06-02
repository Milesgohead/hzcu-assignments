import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Bell,
  Radio,
  Loader2,
} from 'lucide-react';
import Header from '../sections/Header';
import StatsCards from '../sections/StatsCards';
import AssignmentCard from '../sections/AssignmentCard';
import CompletedCard from '../sections/CompletedCard';
import NewAssignmentAlert from '../sections/NewAssignmentAlert';
import NotificationPanel from '../sections/NotificationPanel';
import { useAssignmentWatcher } from '../hooks/useAssignmentWatcher';
import { useAssignments } from '../hooks/useAssignments';
import GanttChart from '../sections/GanttChart';

export default function Home() {
  const [showCompleted, setShowCompleted] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { assignments, loading } = useAssignments();
  const watcher = useAssignmentWatcher(assignments);

  const pending = assignments.filter((a) => a.status === 'pending');
  const completed = assignments.filter((a) => a.status !== 'pending');
  const sortedPending = [...pending].sort(
    (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
  );
  const submittedCount = assignments.filter((a) => a.status === 'submitted').length;
  const gradedCount = assignments.filter((a) => a.status === 'graded').length;

  useEffect(() => {
    const timer = setInterval(() => setLastUpdated(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.location.reload();
  };

  // Group assignments by course
  const grouped = sortedPending.reduce<Record<string, typeof assignments>>(
    (acc, a) => {
      if (!acc[a.course]) acc[a.course] = [];
      acc[a.course].push(a);
      return acc;
    },
    {}
  );

  const courseEmojis: Record<string, string> = {
    '离散控制系统': '🧮',
    '机械设计基础': '⚙️',
    '伺服电机技术': '🔌',
  };

  return (
    <div className="min-h-screen bg-white">
      <NewAssignmentAlert
        newAssignments={watcher.newAssignments}
        visible={watcher.hasNewAssignments}
        onDismiss={watcher.dismissNewAlerts}
      />

      <div className="mx-auto max-w-4xl px-6 py-8 sm:px-10 sm:py-10">
        <Header />

        {loading && (
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            加载数据中...
          </div>
        )}

        <NotificationPanel
          enabled={watcher.notificationEnabled}
          denied={watcher.notificationDenied}
          onEnable={watcher.enableNotifications}
        />

        <AnimatePresence>
          {watcher.isFirstVisit && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="notion-callout p-4 flex items-center gap-3 text-sm text-gray-500">
                <Radio className="h-4 w-4 text-gray-400" />
                <span>
                  智能检测已激活 — 每30分钟自动检查，切回页面时也会立即检测
                  {watcher.notificationEnabled ? ' · 桌面通知已开启' : ''}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-10">
          <StatsCards assignments={assignments} />
        </div>

        <div className="border-t border-gray-100 mb-8" />

        {/* Gantt Chart */}
        <section className="mb-10">
          <GanttChart assignments={assignments} />
        </section>

        <div className="border-t border-gray-100 mb-8" />

        {/* Pending */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold" style={{ color: '#37352f' }}>
                待提交
              </h2>
              <span className="text-sm text-gray-400">{pending.length} 项</span>
            </div>
            <div className="flex items-center gap-2">
              {watcher.notificationEnabled && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  <Bell className="h-3 w-3" />
                  通知开启
                </span>
              )}
              <span className="text-xs text-gray-300">
                {lastUpdated.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <button
                onClick={handleRefresh}
                className="p-1.5 text-gray-300 hover:text-gray-500 rounded-md hover:bg-gray-50 transition-all"
              >
                <motion.div
                  animate={{ rotate: isRefreshing ? 360 : 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </motion.div>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {Object.entries(grouped).map(([course, items], courseIdx) => (
              <motion.div
                key={course}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: courseIdx * 0.1 }}
              >
                <div className="flex items-center gap-2 py-2 mb-2">
                  <span className="text-base">{courseEmojis[course] || '📖'}</span>
                  <h3 className="text-sm font-medium text-gray-500">{course}</h3>
                  <div className="flex-1 h-px bg-gray-100 ml-2" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2 mb-6">
                  {items.map((assignment, i) => (
                    <AssignmentCard
                      key={assignment.id}
                      assignment={assignment}
                      index={i + courseIdx * items.length}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <div className="border-t border-gray-100 mb-8" />

        {/* Completed */}
        <section>
          <button
            onClick={() => setShowCompleted(!showCompleted)}
            className="flex items-center gap-2 mb-4 group"
          >
            {showCompleted ? (
              <ChevronDown className="h-4 w-4 text-gray-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-400" />
            )}
            <h2 className="text-lg font-semibold" style={{ color: '#37352f' }}>
              已完成
            </h2>
            <span className="text-sm text-gray-400">
              {completed.length} 项（已提交 {submittedCount} · 已评分 {gradedCount}）
            </span>
          </button>

          <AnimatePresence>
            {showCompleted && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="notion-card p-4">
                  {completed.map((a, i) => (
                    <CompletedCard key={a.id} assignment={a} index={i} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <footer className="mt-16 pt-6 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-300">
            学在城院 · 作业看板 · 浙大城市学院
          </p>
          <p className="text-xs text-gray-300 mt-1">
            数据自动更新于 {lastUpdated.toLocaleString('zh-CN')}
          </p>
        </footer>
      </div>
    </div>
  );
}
