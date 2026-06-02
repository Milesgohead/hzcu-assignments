import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Clock } from 'lucide-react';
import type { Assignment } from '../types/assignment';

interface Props {
  newAssignments: Assignment[];
  visible: boolean;
  onDismiss: () => void;
}

export default function NewAssignmentAlert({ newAssignments, visible, onDismiss }: Props) {
  if (newAssignments.length === 0) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed inset-x-4 top-5 z-50 mx-auto max-w-md sm:inset-x-auto"
        >
          <div className="bg-white border border-gray-200 shadow-xl shadow-gray-200/50 rounded-xl p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-blue-500" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold" style={{ color: '#37352f' }}>
                    发现 {newAssignments.length} 项新作业
                  </h3>
                  <p className="text-xs text-gray-400">上次查看后新增</p>
                </div>
              </div>
              <button
                onClick={onDismiss}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-50 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* List */}
            <div className="space-y-2 mb-4">
              {newAssignments.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 + i * 0.06 }}
                  className="flex items-center gap-3 py-2.5 px-3 bg-gray-50 rounded-lg"
                >
                  <div
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: a.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-700 truncate">{a.title}</p>
                    <p className="text-xs text-gray-400">{a.course}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400 shrink-0">
                    <Clock className="h-3 w-3" />
                    {new Date(a.deadline).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Action */}
            <button
              onClick={onDismiss}
              className="w-full py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors"
            >
              知道了
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
