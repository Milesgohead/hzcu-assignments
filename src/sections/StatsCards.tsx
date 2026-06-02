import { motion } from 'framer-motion';
import type { Assignment } from '../types/assignment';

interface Props {
  assignments: Assignment[];
}

export default function StatsCards({ assignments }: Props) {
  const pendingAssignments = assignments.filter(a => a.status === 'pending');
  const completedAssignments = assignments.filter(a => a.status !== 'pending');
  
  const criticalCount = pendingAssignments.filter(a => {
    const deadline = new Date(a.deadline).getTime();
    const now = new Date().getTime();
    const diffDays = (deadline - now) / (1000 * 60 * 60 * 24);
    return diffDays <= 1 && diffDays > 0;
  }).length;

  const urgentCount = pendingAssignments.filter(a => {
    const deadline = new Date(a.deadline).getTime();
    const now = new Date().getTime();
    const diffDays = (deadline - now) / (1000 * 60 * 60 * 24);
    return diffDays <= 3 && diffDays > 1;
  }).length;

  const stats = [
    { emoji: '📝', label: '待提交', value: pendingAssignments.length },
    { emoji: '🔥', label: '即将截止', value: criticalCount },
    { emoji: '⚡', label: '较紧急', value: urgentCount },
    { emoji: '✅', label: '已完成', value: completedAssignments.length },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className="notion-card p-4 hover:bg-gray-50/50 cursor-default"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">{stat.emoji}</span>
            <div>
              <p className="text-lg font-semibold" style={{ color: '#37352f' }}>
                {stat.value}
              </p>
              <p className="text-xs text-gray-400">{stat.label}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
