import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  BellOff,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Radio,
} from 'lucide-react';

interface Props {
  enabled: boolean;
  denied: boolean;
  onEnable: () => Promise<boolean>;
}

export default function NotificationPanel({ enabled, denied, onEnable }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [result, setResult] = useState<'success' | 'error' | null>(null);

  const handleEnable = async () => {
    setRequesting(true);
    const granted = await onEnable();
    setResult(granted ? 'success' : 'error');
    setRequesting(false);
    setTimeout(() => setResult(null), 3000);
  };

  if (enabled) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="mb-6"
    >
      <div className="notion-callout p-4">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex w-full items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-amber-50 flex items-center justify-center">
              {denied ? (
                <BellOff className="h-4 w-4 text-amber-500" />
              ) : (
                <Bell className="h-4 w-4 text-amber-500" />
              )}
            </div>
            <div className="text-left">
              <h3 className="text-sm font-medium" style={{ color: '#37352f' }}>
                {denied ? '通知权限被拒绝' : '开启桌面通知'}
              </h3>
              <p className="text-xs text-gray-400">
                {denied ? '请在浏览器设置中手动开启' : '有新作业时自动弹窗提醒'}
              </p>
            </div>
          </div>
          <motion.div
            animate={{ rotate: expanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </motion.div>
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                <div className="flex items-start gap-2.5 text-xs text-gray-500">
                  <Radio className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>开启后，检测到新作业时会弹出系统桌面通知，即使页面在后台也能收到</span>
                </div>

                {!denied && (
                  <button
                    onClick={handleEnable}
                    disabled={requesting}
                    className="w-full py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {requesting ? '请求中...' : '立即开启通知'}
                  </button>
                )}

                {denied && (
                  <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-500">
                    <p className="mb-2 font-medium text-gray-600">如何手动开启：</p>
                    <ol className="list-decimal list-inside space-y-1">
                      <li>点击地址栏左侧的 🔒 图标</li>
                      <li>找到"通知"选项</li>
                      <li>选择"允许"</li>
                      <li>刷新页面</li>
                    </ol>
                  </div>
                )}

                {result === 'success' && (
                  <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 p-2.5 rounded-lg">
                    <CheckCircle2 className="h-4 w-4" />
                    通知已开启！已发送测试消息
                  </div>
                )}
                {result === 'error' && (
                  <div className="flex items-center gap-2 text-xs text-red-500 bg-red-50 p-2.5 rounded-lg">
                    <AlertCircle className="h-4 w-4" />
                    未能开启通知，请检查浏览器权限设置
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
