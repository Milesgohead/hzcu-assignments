import { motion } from 'framer-motion';
import type { Assignment } from '../types/assignment';

interface Props {
  assignment: Assignment;
  index: number;
}

export default function CompletedCard({ assignment, index }: Props) {
  const courseEmoji = getCourseEmoji(assignment.course);
  const isGraded = assignment.status === 'graded';
  const isSubmitted = assignment.status === 'submitted';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      className="flex items-center gap-3 py-3 px-1 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 rounded-md transition-colors"
    >
      <span className={`text-sm ${isGraded ? 'text-green-500' : 'text-blue-500'}`}>
        {isGraded ? '✓' : '↗'}
      </span>
      <span className="text-gray-400 text-sm">{courseEmoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-600 truncate">{assignment.title}</p>
        <p className="text-xs text-gray-400">{assignment.course}</p>
      </div>
      {isGraded && assignment.score !== undefined && (
        <span className="text-sm font-semibold text-green-600 font-mono">
          {assignment.score}分
        </span>
      )}
      {isSubmitted && (
        <span className="text-xs text-blue-500 bg-blue-50 px-2 py-0.5 rounded-full">
          已提交
        </span>
      )}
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
