export interface Assignment {
  id: string;
  course: string;
  title: string;
  deadline: string;
  status: 'pending' | 'submitted' | 'graded';
  score?: number;
  color: string;
}
