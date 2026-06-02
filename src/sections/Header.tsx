import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const timeStr = currentTime.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const dateStr = currentTime.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-8"
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
        <span className="hover:text-gray-600 cursor-pointer transition-colors">学在城院</span>
        <span>/</span>
        <span className="text-gray-500">作业看板</span>
      </div>

      {/* Title */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 
            className="text-[40px] font-bold leading-tight mb-2"
            style={{ color: '#37352f', fontFamily: 'ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
          >
            作业看板
          </h1>
          <p className="text-sm text-gray-400">
            {dateStr} · 陈思源（32303057）
          </p>
        </div>
        <div className="text-right pt-2">
          <p className="text-sm text-gray-400 font-mono tabular-nums">{timeStr}</p>
        </div>
      </div>
    </motion.header>
  );
}
