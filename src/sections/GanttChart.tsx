import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Assignment } from '../types/assignment';

interface Props {
  assignments: Assignment[];
}

interface TooltipData {
  assignment: Assignment;
  x: number;
  y: number;
}

export default function GanttChart({ assignments }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<TooltipData | null>(null);

  const pendingAssignments = assignments
    .filter((a) => a.status === 'pending')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  // Time range
  const { startDate, endDate, daysTotal } = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const start = new Date(now);

    const maxDeadline = pendingAssignments.length > 0
      ? new Date(Math.max(...pendingAssignments.map((a) => new Date(a.deadline).getTime())))
      : new Date(start.getTime() + 7 * 86400000);
    maxDeadline.setHours(23, 59, 59, 999);

    // Add padding: 1 day before, 2 days after
    const s = new Date(start.getTime() - 86400000);
    const e = new Date(maxDeadline.getTime() + 2 * 86400000);
    const total = Math.ceil((e.getTime() - s.getTime()) / 86400000);

    return { startDate: s, endDate: e, daysTotal: total };
  }, [pendingAssignments]);

  // Date labels (every 2 days or every day if range is small)
  const dateLabels = useMemo(() => {
    const labels: { date: Date; label: string }[] = [];
    const step = daysTotal <= 7 ? 1 : daysTotal <= 14 ? 2 : 3;

    for (let i = 0; i <= daysTotal; i += step) {
      const d = new Date(startDate.getTime() + i * 86400000);
      labels.push({
        date: d,
        label: d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' }),
      });
    }
    return labels;
  }, [startDate, daysTotal]);

  const getPositionPercent = (deadline: string) => {
    const d = new Date(deadline).getTime();
    const start = startDate.getTime();
    const end = endDate.getTime();
    return ((d - start) / (end - start)) * 100;
  };

  const todayPercent = getPositionPercent(new Date().toISOString());

  // Course emoji map
  const courseEmoji: Record<string, string> = {
    '离散控制系统': '🧮',
    '机械设计基础': '⚙️',
    '伺服电机技术': '🔌',
    '机器人技术及其应用': '🤖',
    '电子技术': '💡',
    '文献检索与科技写作': '📝',
  };

  const handleMouseEnter = (assignment: Assignment, e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltip({
        assignment,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top - 80,
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect && tooltip) {
      setTooltip({
        ...tooltip,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top - 80,
      });
    }
  };

  if (pendingAssignments.length === 0) {
    return (
      <div className="notion-card p-8 text-center text-sm text-gray-400">
        暂无待提交作业
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="notion-card p-5 overflow-hidden"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTooltip(null)}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-semibold" style={{ color: '#37352f' }}>
            📅 时间线
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {startDate.toLocaleDateString('zh-CN')} — {endDate.toLocaleDateString('zh-CN')}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <span className="inline-block w-3 h-3 rounded-sm bg-gray-200" />
          <span className="mr-3">剩余时间</span>
          <span className="inline-block w-0.5 h-3 bg-red-400" />
          <span>今天</span>
        </div>
      </div>

      {/* Chart */}
      <div className="relative">
        {/* Date axis */}
        <div className="flex justify-between mb-3 px-2">
          {dateLabels.map((d, i) => {
            const left = ((d.date.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100;
            const isToday = d.date.toDateString() === new Date().toDateString();
            return (
              <div
                key={i}
                className="absolute text-[10px] text-gray-400"
                style={{ left: `${left}%`, transform: 'translateX(-50%)' }}
              >
                <span className={isToday ? 'font-semibold text-red-500' : ''}>
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Grid lines + Bars */}
        <div className="relative mt-6">
          {/* Grid */}
          {dateLabels.map((d, i) => {
            const left = ((d.date.getTime() - startDate.getTime()) / (endDate.getTime() - startDate.getTime())) * 100;
            return (
              <div
                key={`grid-${i}`}
                className="absolute top-0 bottom-0 w-px bg-gray-100"
                style={{ left: `${left}%` }}
              />
            );
          })}

          {/* Today line */}
          <div
            className="absolute top-0 bottom-0 w-px bg-red-400 z-10"
            style={{ left: `${todayPercent}%` }}
          >
            <div className="absolute -top-1 -translate-x-1/2">
              <div className="w-2 h-2 rounded-full bg-red-400" />
            </div>
          </div>

          {/* Assignment bars */}
          <div className="space-y-3 pt-3">
            {pendingAssignments.map((assignment, index) => {
              const deadlinePercent = getPositionPercent(assignment.deadline);
              const startPercent = Math.max(0, deadlinePercent - 25); // Assume assignment starts ~25% before deadline
              const width = deadlinePercent - startPercent;

              

              return (
                <motion.div
                  key={assignment.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="flex items-center gap-3 group"
                  onMouseEnter={(e) => handleMouseEnter(assignment, e)}
                >
                  {/* Label */}
                  <div className="w-24 sm:w-32 shrink-0 text-right pr-2">
                    <span className="text-xs text-gray-500 truncate block" title={assignment.title}>
                      {courseEmoji[assignment.course] || '📖'} {assignment.title.length > 8 ? assignment.title.slice(0, 8) + '...' : assignment.title}
                    </span>
                  </div>

                  {/* Bar track */}
                  <div className="flex-1 relative h-7 bg-gray-50 rounded-md overflow-visible">
                    {/* Duration bar */}
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(3, width)}%` }}
                      transition={{ duration: 0.8, delay: 0.2 + index * 0.08, ease: 'easeOut' }}
                      className="absolute top-1 bottom-1 rounded-md"
                      style={{
                        left: `${startPercent}%`,
                        backgroundColor: assignment.color + '20',
                        borderLeft: `3px solid ${assignment.color}`,
                      }}
                    >
                      {/* Deadline dot */}
                      <div
                        className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 border-white shadow-sm"
                        style={{ backgroundColor: assignment.color }}
                      />
                    </motion.div>

                    {/* Deadline label on hover */}
                    <div className="absolute top-1/2 -translate-y-1/2 text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                      style={{ left: `${deadlinePercent + 2}%` }}
                    >
                      {new Date(assignment.deadline).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute z-50 bg-white border border-gray-200 shadow-lg rounded-lg p-3 text-xs pointer-events-none"
            style={{
              left: Math.min(tooltip.x, (containerRef.current?.offsetWidth || 400) - 200),
              top: tooltip.y,
              minWidth: 180,
            }}
          >
            <p className="font-semibold mb-1" style={{ color: '#37352f' }}>
              {tooltip.assignment.title}
            </p>
            <p className="text-gray-400 mb-1">{tooltip.assignment.course}</p>
            <p className="text-gray-500">
              截止：{new Date(tooltip.assignment.deadline).toLocaleString('zh-CN', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1 notion-pill"
              style={{ backgroundColor: tooltip.assignment.color + '15', color: tooltip.assignment.color, borderColor: tooltip.assignment.color + '30' }}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tooltip.assignment.color }} />
              待提交
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
