import { useState, useEffect } from 'react';
import type { Assignment } from '../types/assignment';

const FALLBACK_DATA: Assignment[] = [
  {
    id: '4',
    course: '伺服电机技术',
    title: '第六章 交流电机的原理及模型 第一次作业',
    deadline: '2026-06-02T23:59:00',
    status: 'pending',
    color: '#8b5cf6',
  },
  {
    id: '7',
    course: '电子技术',
    title: '第十三次课课后作业',
    deadline: '2026-06-03T23:59:00',
    status: 'pending',
    color: '#10b981',
  },
  {
    id: '6',
    course: '伺服电机技术',
    title: '伺服电机技术第三章大作业',
    deadline: '2026-06-03T23:59:00',
    status: 'pending',
    color: '#ec4899',
  },
  {
    id: '8',
    course: '文献检索与科技写作',
    title: '期末论文',
    deadline: '2026-06-18T23:59:00',
    status: 'pending',
    color: '#6366f1',
  },
  {
    id: '2',
    course: '离散控制系统',
    title: '第四章 双闭环控制方式第一次作业',
    deadline: '2026-05-31T23:59:00',
    status: 'submitted',
    color: '#f59e0b',
  },
  {
    id: '1',
    course: '离散控制系统',
    title: '作业三',
    deadline: '2026-05-28T23:59:00',
    status: 'submitted',
    color: '#ef4444',
  },
  {
    id: '5',
    course: '机械设计基础',
    title: '机械零件设计概论',
    deadline: '2026-05-27T10:49:00',
    status: 'graded',
    score: 100,
    color: '#10b981',
  },
];

export function useAssignments() {
  const [assignments, setAssignments] = useState<Assignment[]>(FALLBACK_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/assignments.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load');
        return res.json();
      })
      .then((data: Assignment[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setAssignments(data);
        }
        setLoading(false);
      })
      .catch(() => {
        setError('使用本地数据');
        setLoading(false);
      });
  }, []);

  return { assignments, loading, error };
}
