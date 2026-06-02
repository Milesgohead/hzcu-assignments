import { motion } from 'framer-motion';
import { useCountdown } from '../hooks/useCountdown';
import type { Assignment } from '../types/assignment';

interface Props {
  assignment: Assignment;
  index: number;
}

export default function AssignmentCard({ assignment, index }: Props) {
  const cd = useCountdown(assignment.deadline);

  const urgencyConfig = {
    critical: {
      pill: 'notion-pill-red',
      dot: 'bg-red-500',
      border: 'border-red-200 hover:border-red-300',
      bg: 'hover:bg-red-50/30',
    },
    warning: {
      pill: 'notion-pill-amber',
      dot: 'bg-amber-500',
      border: 'border-amber-200 hover:border-amber-300',
      bg: 'hover:bg-amber-50/30',
    },
    normal: {
      pill: 'notion-pill-blue',
      dot: 'bg-blue-500',
      border: 'border-gray-200 hover:border-gray-300',
      bg: 'hover:bg-gray-50/50',
    },
  }[cd.urgencyLevel];

  const formatDeadline = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    const isTomorrow = new Date(now.getTime() + 86400000).toDateString() === d.toDateString();
    
    if (isToday) return '今天 ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    if (isTomorrow) return '明天 ' + d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    
    return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const urgencyLabel = cd.isExpired ? '已截止' : cd.days <= 1 ? '紧急' : cd.days <= 3 ? '较急' : '充裕';
  const courseEmoji = getCourseEmoji(assignment.course);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
      className={`notion-card p-5 ${urgencyConfig.bg} ${urgencyConfig.border} border`}
    >
      {/* Top: Course + Status */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>{courseEmoji}</span>
          <span>{assignment.course}</span>
        </div>
        <span className={`notion-pill ${urgencyConfig.pill}`}>
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${urgencyConfig.dot} mr-1.5`} />
          {urgencyLabel}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold mb-4" style={{ color: '#37352f' }}>
        {assignment.title}
      </h3>

      {/* Countdown - Clean Notion style */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">截止于 {formatDeadline(assignment.deadline)}</span>
          <span className="text-xs font-mono text-gray-400">
            {cd.isExpired ? (
              <span className="text-red-500 font-medium">已过期</span>
            ) : cd.days === 0 ? (
              <span className="text-red-500 font-medium">{cd.hours} 小时后</span>
            ) : (
              <span>{cd.days} 天 {cd.hours} 小时</span>
            )}
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${cd.progress}%` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              cd.urgencyLevel === 'critical' 
                ? 'bg-red-400' 
                : cd.urgencyLevel === 'warning' 
                ? 'bg-amber-400' 
                : 'bg-blue-400'
            }`}
          />
        </div>
      </div>

      {/* Detailed countdown blocks */}
      <div className="grid grid-cols-4 gap-2 mt-4">
        {[
          { value: cd.days, label: '天' },
          { value: cd.hours, label: '时' },
          { value: cd.minutes, label: '分' },
          { value: cd.seconds, label: '秒' },
        ].map((item, i) => (
          <div
            key={i}
            className="flex flex-col items-center py-2 rounded-md bg-gray-50 border border-gray-100"
          >
            <motion.span
              key={item.value + i}
              initial={{ opacity: 0.5 }}
              animate={{ opacity: 1 }}
              className="text-base font-semibold font-mono tabular-nums"
              style={{ color: '#37352f' }}
            >
              {String(item.value).padStart(2, '0')}
            </motion.span>
            <span className="text-[10px] text-gray-400 mt-0.5">{item.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function getCourseEmoji(course: string): string {
  const map: Record<string, string> = {
    '离散控制系统': '🧮',
    '机械设计基础': '⚙️',
    '伺服电机技术': '🔌',
    '机器人技术及其应用': '🤖',
    '电子技术': '💡',
    '文献检索与科技写作': '📝',
  };
  return map[course] || '📖';
}
