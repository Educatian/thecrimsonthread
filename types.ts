
export interface Task {
  id: number;
  name: string;
  phase: 'Coursework' | 'Exams' | 'Dissertation' | string;
  start_date: string;
  end_date: string;
  dependencies: string;
}

export interface CalendarEvent {
  event_summary: string;
  event_description: string;
  event_start_date: string;
  event_location: string;
}

export interface SubTaskGroup {
  title: string;
  tasks: string[];
  estimated_duration_months: number;
}

export interface TaskNote {
  title: string;
  content: string;
}

export interface TaskDetails {
  what: string;
  why: string;
  sub_task_groups: SubTaskGroup[];
  notes?: TaskNote[];
}