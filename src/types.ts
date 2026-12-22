export type Section = 'Nursery' | 'Primary' | 'Junior Secondary' | 'Senior Secondary' | 'Secondary';
export type Term = 'First' | 'Second' | 'Third';
export type Role = 'admin' | 'teacher';

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: Role;
  assignedSections?: Section[];
  assignedSubjects?: string[]; // subject IDs
}

export interface Student {
  id: string;
  name: string;
  classId: string;
  section: Section;
  rollNumber: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  section: Section;
}

export type Result = {
  id: string;
  studentId: string;
  subjectId: string;
  classId: string;
  term: Term;
  sessionId: string;
  ca1: number;
  ca2: number;
  exam: number;
  total: number;
  grade: string;
  teacherId: string;
  updatedAt: any;
};

export interface Class {
  id: string;
  name: string;
  section: Section;
}

export interface Session {
  id: string;
  year: string;
  active: boolean;
}
