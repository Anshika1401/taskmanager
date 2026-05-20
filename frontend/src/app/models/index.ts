export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  createdAt?: string;
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: User;
  members: User[];
  status: 'active' | 'completed' | 'archived';
  createdAt?: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  project: Project | { _id: string; name: string };
  assignee: User | null;
  createdBy: User;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
