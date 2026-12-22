export type Role = 'admin' | 'student';

export interface Profile {
  id: string;
  role: Role;
  full_name: string | null;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  total_days: number;
  is_active: boolean;
  created_at: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  order_index: number;
}

export interface Topic {
  id: string;
  course_id: string;
  module_id: string | null;
  day_number: number;
  title: string;
  video_url: string | null;
  resource_url: string | null;
  notes: string | null;
  created_at: string;
}

export interface CourseWithStats extends Course {
  topic_count: number;
}
