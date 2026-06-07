import type {
	Student,
	Subject,
	MasteryData,
	HomeworkRecord,
	ExamRecord,
	Comment,
	Goal,
	ClassHealth
} from '$lib/types';
import {
	generateStudents,
	getSubjects,
	generateMasteryData,
	generateHomeworkRecords,
	generateExamRecords,
	generateComments,
	generateGoals,
	generateClassHealth,
	getMasteryWeights
} from '$lib/mock/generator';

function delay<T>(data: T, ms = 200): Promise<T> {
	return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

export async function fetchStudents(): Promise<Student[]> {
	return delay(generateStudents(), 100);
}

export async function fetchSubjects(): Promise<Subject[]> {
	return delay(getSubjects(), 50);
}

export async function fetchMasteryData(studentId: string): Promise<MasteryData[]> {
	return delay(generateMasteryData(studentId), 100);
}

export async function fetchHomeworkRecords(studentId: string): Promise<HomeworkRecord[]> {
	return delay(generateHomeworkRecords(studentId), 150);
}

export async function fetchExamRecords(studentId: string): Promise<ExamRecord[]> {
	return delay(generateExamRecords(studentId), 150);
}

export async function fetchComments(studentId: string): Promise<Comment[]> {
	return delay(generateComments(studentId), 100);
}

export async function fetchGoals(studentId: string): Promise<Goal[]> {
	return delay(generateGoals(studentId), 100);
}

export async function fetchClassHealth(): Promise<ClassHealth> {
	return delay(generateClassHealth(), 200);
}

export function getMasteryWeightConfig() {
	return getMasteryWeights();
}

export async function addComment(
	studentId: string,
	teacherName: string,
	content: string,
	isInternal: boolean,
	mentions: string[]
): Promise<Comment> {
	const newComment: Comment = {
		id: `comment-${studentId}-${Date.now()}`,
		teacherId: 'current-teacher',
		teacherName,
		content,
		timestamp: new Date().toISOString(),
		isInternal,
		mentions
	};
	return delay(newComment, 100);
}
