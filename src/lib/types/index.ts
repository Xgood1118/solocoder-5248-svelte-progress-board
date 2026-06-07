export interface Student {
	id: string;
	name: string;
	grade: number;
	class: string;
	avatar?: string;
}

export interface Subject {
	id: string;
	name: string;
}

export interface MasteryData {
	subjectId: string;
	subjectName: string;
	testScore: number;
	homeworkAccuracy: number;
	classHours: number;
	masteryPercent: number;
	hasData: boolean;
}

export interface HomeworkRecord {
	date: string;
	subjectId: string;
	total: number;
	submitted: number;
	late: number;
	missing: number;
	madeUp: number;
}

export interface ExamRecord {
	id: string;
	name: string;
	date: string;
	subjectId: string;
	score: number;
	fullScore: number;
	rank: number;
	classSize: number;
	classAvgRank: number;
	analysis?: string;
	rankChange: number;
}

export interface Comment {
	id: string;
	teacherId: string;
	teacherName: string;
	content: string;
	timestamp: string;
	isInternal: boolean;
	mentions: string[];
}

export interface Goal {
	id: string;
	title: string;
	description: string;
	type: 'score' | 'count' | 'other';
	targetValue?: number;
	subjectId?: string;
	deadline: string;
	createdAt: string;
	weeklyProgress: GoalWeeklyProgress[];
}

export interface GoalWeeklyProgress {
	weekStart: string;
	weekEnd: string;
	actualValue: number;
	completed: boolean;
}

export interface ClassHealth {
	avgMastery: number;
	studentsToWatch: number;
	mostImprovedStudent: {
		id: string;
		name: string;
		improvement: number;
	};
	mostImprovedSubject: {
		id: string;
		name: string;
		improvement: number;
	};
}

export type ViewMode = 'teacher' | 'student' | 'parent';
