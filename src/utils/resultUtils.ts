import { Result, Term } from '../types';

export interface StudentTermResult {
  studentId: string;
  subjectScores: Record<string, {
    ca1: number;
    ca2: number;
    exam: number;
    total: number;
  }>;
  termTotal: number;
  termAverage: number;
}

export interface StudentCumulativeResult {
  studentId: string;
  subjects: Record<string, {
    term1?: number;
    term2?: number;
    term3?: number;
    cumulativeTotal?: number;
    cumulativeAverage?: number;
  }>;
  overallAverage: number;
}

export const processTermGrades = (
  studentId: string,
  results: Result[]
): StudentTermResult => {
  const subjectScores: StudentTermResult['subjectScores'] = {};
  let totalScore = 0;
  let subjectCount = 0;

  results.forEach((r) => {
    if (r.studentId === studentId) {
      subjectScores[r.subjectId] = {
        ca1: r.ca1,
        ca2: r.ca2,
        exam: r.exam,
        total: r.total,
      };
      totalScore += r.total;
      subjectCount++;
    }
  });

  return {
    studentId,
    subjectScores,
    termTotal: totalScore,
    termAverage: subjectCount > 0 ? totalScore / subjectCount : 0,
  };
};

export const calculateCumulative = (
  studentId: string,
  allResults: Result[], // Should include results from term 1, 2, and 3 for the same session
): StudentCumulativeResult => {
  const subjects: StudentCumulativeResult['subjects'] = {};
  
  allResults.forEach((r) => {
    if (r.studentId !== studentId) return;

    if (!subjects[r.subjectId]) {
      subjects[r.subjectId] = {};
    }

    if (r.term === 'First') subjects[r.subjectId].term1 = r.total;
    if (r.term === 'Second') subjects[r.subjectId].term2 = r.total;
    if (r.term === 'Third') subjects[r.subjectId].term3 = r.total;
  });

  let totalAvg = 0;
  let count = 0;

  Object.keys(subjects).forEach((sId) => {
    const s = subjects[sId];
    const terms = [s.term1, s.term2, s.term3].filter((v) => v !== undefined) as number[];
    if (terms.length > 0) {
      const sum = terms.reduce((a, b) => a + b, 0);
      s.cumulativeTotal = sum;
      s.cumulativeAverage = sum / terms.length;
      totalAvg += s.cumulativeAverage;
      count++;
    }
  });

  return {
    studentId,
    subjects,
    overallAverage: count > 0 ? totalAvg / count : 0,
  };
};
