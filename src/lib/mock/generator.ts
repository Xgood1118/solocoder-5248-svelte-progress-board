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

const SUBJECTS: Subject[] = [
	{ id: 'math', name: '数学' },
	{ id: 'chinese', name: '语文' },
	{ id: 'english', name: '英语' },
	{ id: 'physics', name: '物理' },
	{ id: 'chemistry', name: '化学' }
];

const TEACHERS = [
	{ id: 't1', name: '张老师' },
	{ id: 't2', name: '李老师' },
	{ id: 't3', name: '王老师' }
];

const FIRST_NAMES = [
	'子轩', '雨萱', '浩然', '梓涵', '宇辰',
	'欣怡', '子豪', '思琪', '皓轩', '梓萱',
	'晨阳', '雅婷', '博文', '佳怡', '子墨',
	'雨桐', '星辰', '诗琪', '天佑', '梦琪'
];

const LAST_NAMES = [
	'王', '李', '张', '刘', '陈',
	'杨', '黄', '赵', '周', '吴',
	'徐', '孙', '马', '朱', '胡'
];

function seededRandom(seed: number) {
	let s = seed;
	return () => {
		s = (s * 9301 + 49297) % 233280;
		return s / 233280;
	};
}

function formatDate(d: Date): string {
	return d.toISOString().split('T')[0];
}

function addDays(d: Date, days: number): Date {
	const nd = new Date(d);
	nd.setDate(nd.getDate() + days);
	return nd;
}

const STUDENT_COUNT = 200;
const EXAM_COUNT = 10;
const HOMEWORK_DAYS = 30;

const rand = seededRandom(20240607);

export function generateStudents(): Student[] {
	const students: Student[] = [];
	for (let i = 0; i < STUDENT_COUNT; i++) {
		const lastName = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)];
		const firstName = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)];
		students.push({
			id: `stu-${i + 1}`,
			name: lastName + firstName,
			grade: 9,
			class: (i % 4) + 1 + '班'
		});
	}
	return students;
}

export function getSubjects(): Subject[] {
	return SUBJECTS;
}

const BASE_MASTERY_WEIGHTS = {
	testScore: 0.5,
	homeworkAccuracy: 0.3,
	classHours: 0.2
};

export function getMasteryWeights() {
	return BASE_MASTERY_WEIGHTS;
}

export function generateMasteryData(studentId: string): MasteryData[] {
	const studentIdx = parseInt(studentId.split('-')[1]) - 1;
	const studentRand = seededRandom(studentIdx * 1000 + 1);

	return SUBJECTS.map((subject, sIdx) => {
		const hasData = studentRand() > 0.08;

		if (!hasData) {
			return {
				subjectId: subject.id,
				subjectName: subject.name,
				testScore: 0,
				homeworkAccuracy: 0,
				classHours: 0,
				masteryPercent: 0,
				hasData: false
			};
		}

		const baseLevel = 40 + studentRand() * 50;
		const subjectVariation = (studentRand() - 0.5) * 20;
		const testScore = Math.max(30, Math.min(100, baseLevel + subjectVariation + studentRand() * 10));
		const homeworkAccuracy = Math.max(40, Math.min(100, baseLevel + (studentRand() - 0.3) * 15));
		const classHours = 10 + studentRand() * 20;
		const classHoursNorm = Math.min(100, (classHours / 30) * 100);

		const masteryPercent = Math.round(
			testScore * BASE_MASTERY_WEIGHTS.testScore +
				homeworkAccuracy * BASE_MASTERY_WEIGHTS.homeworkAccuracy +
				classHoursNorm * BASE_MASTERY_WEIGHTS.classHours
		);

		return {
			subjectId: subject.id,
			subjectName: subject.name,
			testScore: Math.round(testScore),
			homeworkAccuracy: Math.round(homeworkAccuracy),
			classHours: Math.round(classHours * 10) / 10,
			masteryPercent: Math.max(0, Math.min(100, masteryPercent)),
			hasData: true
		};
	});
}

export function generateHomeworkRecords(studentId: string): HomeworkRecord[] {
	const studentIdx = parseInt(studentId.split('-')[1]) - 1;
	const studentRand = seededRandom(studentIdx * 1000 + 2);
	const records: HomeworkRecord[] = [];
	const today = new Date('2026-06-07');

	for (let sIdx = 0; sIdx < SUBJECTS.length; sIdx++) {
		const subject = SUBJECTS[sIdx];
		for (let d = 0; d < HOMEWORK_DAYS; d++) {
			const date = addDays(today, -(HOMEWORK_DAYS - 1 - d));
			const dateStr = formatDate(date);

			const total = Math.floor(2 + studentRand() * 3);
			let submitted = 0;
			let late = 0;
			let missing = 0;
			let madeUp = 0;

			const submissionRate = 0.6 + studentRand() * 0.35;

			for (let h = 0; h < total; h++) {
				const r = studentRand();
				if (r < submissionRate) {
					submitted++;
				} else if (r < submissionRate + 0.1) {
					late++;
				} else if (r < submissionRate + 0.2) {
					missing++;
					if (studentRand() < 0.5) {
						madeUp++;
					}
				} else {
					missing++;
				}
			}

			records.push({
				date: dateStr,
				subjectId: subject.id,
				total,
				submitted,
				late,
				missing,
				madeUp
			});
		}
	}

	return records;
}

function generateClassRanks(studentCount: number, examIdx: number): number[] {
	const ranks = Array.from({ length: studentCount }, (_, i) => i + 1);
	const examRand = seededRandom(examIdx * 9999);
	for (let i = ranks.length - 1; i > 0; i--) {
		const j = Math.floor(examRand() * (i + 1));
		[ranks[i], ranks[j]] = [ranks[j], ranks[i]];
	}
	return ranks;
}

export function generateExamRecords(studentId: string): ExamRecord[] {
	const studentIdx = parseInt(studentId.split('-')[1]) - 1;
	const exams: ExamRecord[] = [];
	const today = new Date('2026-06-07');

	const classRanksByExam: number[][] = [];
	for (let e = 0; e < EXAM_COUNT; e++) {
		classRanksByExam.push(generateClassRanks(STUDENT_COUNT, e));
	}

	for (let sIdx = 0; sIdx < SUBJECTS.length; sIdx++) {
		const subject = SUBJECTS[sIdx];
		for (let e = 0; e < EXAM_COUNT; e++) {
			const examDate = addDays(today, -(EXAM_COUNT - 1 - e) * 7 - 5);
			const rank = classRanksByExam[e][studentIdx];
			const fullScore = 100;
			const score = Math.max(
				30,
				Math.min(100, Math.round(100 - (rank / STUDENT_COUNT) * 60 + (rand() - 0.5) * 10))
			);

			const classAvgRank = Math.floor(STUDENT_COUNT / 2);

			exams.push({
				id: `exam-${subject.id}-${e}`,
				name: `第${e + 1}次${subject.name}单元考`,
				date: formatDate(examDate),
				subjectId: subject.id,
				score,
				fullScore,
				rank,
				classSize: STUDENT_COUNT,
				classAvgRank,
				analysis: getExamAnalysis(subject.name, score),
				rankChange: e === 0 ? 0 : classRanksByExam[e - 1][studentIdx] - rank
			});
		}
	}

	return exams.sort((a, b) => a.date.localeCompare(b.date));
}

function getExamAnalysis(subjectName: string, score: number): string {
	if (score >= 90) {
		return `${subjectName}本次考试表现优秀，基础知识掌握扎实，难题解答思路清晰。建议继续保持，可适当增加拓展题练习。`;
	} else if (score >= 75) {
		return `${subjectName}成绩良好，大部分知识点掌握到位。部分中等难度题目有失误，需加强审题和计算准确性。`;
	} else if (score >= 60) {
		return `${subjectName}成绩及格，但基础还不够牢固，简单题也有失分。建议回顾课本基础概念，增加基础题练习量。`;
	}
	return `${subjectName}成绩不及格，基础薄弱，知识体系有明显漏洞。需要系统复习，从最基础的概念开始补起。`;
}

export function generateComments(studentId: string): Comment[] {
	const studentIdx = parseInt(studentId.split('-')[1]) - 1;
	const commentRand = seededRandom(studentIdx * 1000 + 3);
	const comments: Comment[] = [];
	const count = 5 + Math.floor(commentRand() * 8);
	const today = new Date('2026-06-07');

	const commentTemplates = [
		'本周课堂表现积极，回答问题主动 💪',
		'作业完成质量有所提升，继续保持 👍',
		'最近注意力不够集中，需要加强自律 ⚠️',
		'单元测试进步明显，值得表扬 🎉',
		'计算题容易粗心，要注意检查 ✏️',
		'阅读理解能力还需要加强 📖',
		'上课互动很好，思维活跃 💡',
		'背诵任务完成度高，基础扎实 📚',
		'实验操作规范，动手能力强 🔬',
		'作文立意新颖，语言表达还需打磨 ✍️',
		'单词默写全对，非常棒 🌟',
		'几何证明思路清晰，逻辑严谨 🧮',
		'错题本整理认真，复习效率高 📒',
		'与同学讨论问题积极，协作能力强 🤝',
		'学习态度端正，稳步前进 🌱'
	];

	for (let i = 0; i < count; i++) {
		const teacher = TEACHERS[Math.floor(commentRand() * TEACHERS.length)];
		const template = commentTemplates[Math.floor(commentRand() * commentTemplates.length)];
		const isInternal = commentRand() < 0.3;

		const date = addDays(today, -Math.floor(commentRand() * 60));
		date.setHours(9 + Math.floor(commentRand() * 9), Math.floor(commentRand() * 60));

		comments.push({
			id: `comment-${studentId}-${i}`,
			teacherId: teacher.id,
			teacherName: teacher.name,
			content: template,
			timestamp: date.toISOString(),
			isInternal,
			mentions: []
		});
	}

	return comments.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function generateGoals(studentId: string): Goal[] {
	const studentIdx = parseInt(studentId.split('-')[1]) - 1;
	const goalRand = seededRandom(studentIdx * 1000 + 4);
	const goals: Goal[] = [];

	const goalTemplates = [
		{ title: '数学期中考要90分以上', type: 'score' as const, subjectId: 'math' },
		{ title: '本周完成5套卷子', type: 'count' as const, subjectId: undefined },
		{ title: '英语单词每天背20个', type: 'count' as const, subjectId: 'english' },
		{ title: '物理实验操作得满分', type: 'other' as const, subjectId: 'physics' },
		{ title: '作文提升到一类文水平', type: 'other' as const, subjectId: 'chinese' },
		{ title: '化学方程式全部背熟', type: 'other' as const, subjectId: 'chemistry' }
	];

	const goalCount = 2 + Math.floor(goalRand() * 3);
	const today = new Date('2026-06-07');

	for (let i = 0; i < goalCount; i++) {
		const tpl = goalTemplates[Math.floor(goalRand() * goalTemplates.length)];
		const weeks = 4 + Math.floor(goalRand() * 4);
		const weeklyProgress: Goal['weeklyProgress'] = [];

		for (let w = 0; w < weeks; w++) {
			const weekEnd = addDays(today, -(weeks - 1 - w) * 7);
			const weekStart = addDays(weekEnd, -6);
			const completed = goalRand() > 0.4;

			weeklyProgress.push({
				weekStart: formatDate(weekStart),
				weekEnd: formatDate(weekEnd),
				actualValue: completed ? 1 : 0,
				completed
			});
		}

		goals.push({
			id: `goal-${studentId}-${i}`,
			title: tpl.title,
			description: tpl.title + '，加油！',
			type: tpl.type,
			targetValue: tpl.type === 'score' ? 90 : tpl.type === 'count' ? 5 : undefined,
			subjectId: tpl.subjectId,
			deadline: formatDate(addDays(today, 30)),
			createdAt: formatDate(addDays(today, -weeks * 7)),
			weeklyProgress
		});
	}

	return goals;
}

export function generateClassHealth(): ClassHealth {
	const allMastery: number[] = [];
	const studentImprovements: { id: string; name: string; improvement: number }[] = [];
	const subjectImprovements: { [key: string]: number } = {};

	const students = generateStudents();

	for (const student of students) {
		const masteryList = generateMasteryData(student.id);
		const validMastery = masteryList.filter((m) => m.hasData);
		const avg =
			validMastery.length > 0
				? validMastery.reduce((sum, m) => sum + m.masteryPercent, 0) / validMastery.length
				: 0;
		allMastery.push(avg);

		const improvement = (rand() - 0.3) * 15;
		studentImprovements.push({
			id: student.id,
			name: student.name,
			improvement: Math.round(improvement * 10) / 10
		});
	}

	for (const subject of SUBJECTS) {
		subjectImprovements[subject.id] = Math.round((rand() - 0.2) * 10 * 10) / 10;
	}

	const avgMastery = Math.round(
		allMastery.reduce((sum, v) => sum + v, 0) / allMastery.length
	);
	const studentsToWatch = allMastery.filter((v) => v < 60).length;
	const mostImprovedStudent = [...studentImprovements].sort(
		(a, b) => b.improvement - a.improvement
	)[0];

	const mostImprovedSubjectEntry = Object.entries(subjectImprovements).sort(
		(a, b) => b[1] - a[1]
	)[0];
	const mostImprovedSubject = {
		id: mostImprovedSubjectEntry[0],
		name: SUBJECTS.find((s) => s.id === mostImprovedSubjectEntry[0])!.name,
		improvement: mostImprovedSubjectEntry[1]
	};

	return {
		avgMastery,
		studentsToWatch,
		mostImprovedStudent,
		mostImprovedSubject
	};
}
