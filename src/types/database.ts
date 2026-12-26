export type ProjectType = "project" | "certificate";

export interface Profile {
  id: number;
  name: string;
  role: string;
  description: string;
  photo_url: string;
  cv_url: string;
  is_available: boolean;
  years_exp: number;
  projects_done: number;
  clients: number;
}

export interface Project {
  id: number;
  type: ProjectType;
  title: string;
  description: string;
  image_url: string;
  tags: string[];
  category: string;
  year: string;
  demo_url: string;
  is_featured: boolean;
  sort_order: number;
}

export interface Skill {
  id: number;
  name: string;
  sort_order: number;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  message: string;
  is_read?: boolean;
  created_at?: string;
}
