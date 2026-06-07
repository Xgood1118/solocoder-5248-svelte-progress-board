<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import MasteryPanel from '$lib/components/mastery/MasteryPanel.svelte';
	import HomeworkChart from '$lib/components/homework/HomeworkChart.svelte';
	import RankingChart from '$lib/components/ranking/RankingChart.svelte';
	import CommentTimeline from '$lib/components/timeline/CommentTimeline.svelte';
	import GoalPanel from '$lib/components/goal/GoalPanel.svelte';
	import type { Student, MasteryData, HomeworkRecord, ExamRecord, Comment, Goal } from '$lib/types';
	import {
		fetchStudents,
		fetchMasteryData,
		fetchHomeworkRecords,
		fetchExamRecords,
		fetchComments,
		fetchGoals
	} from '$lib/api';

	let student = $state<Student | null>(null);
	let masteryList = $state<MasteryData[]>([]);
	let homeworkRecords = $state<HomeworkRecord[]>([]);
	let examRecords = $state<ExamRecord[]>([]);
	let comments = $state<Comment[]>([]);
	let goals = $state<Goal[]>([]);
	let subjectFilter = $state<string | null>(null);
	let loading = $state(true);

	const subjects = $derived.by(() => {
		return masteryList.map((m) => ({ id: m.subjectId, name: m.subjectName }));
	});

	async function loadData(studentId: string) {
		loading = true;
		try {
			const [students, mastery, homework, exams, cmts, gls] = await Promise.all([
				fetchStudents(),
				fetchMasteryData(studentId),
				fetchHomeworkRecords(studentId),
				fetchExamRecords(studentId),
				fetchComments(studentId),
				fetchGoals(studentId)
			]);

			student = students.find((s) => s.id === studentId) || null;
			masteryList = mastery;
			homeworkRecords = homework;
			examRecords = exams;
			comments = cmts;
			goals = gls;
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		const params = $page.params;
		const studentId = params.id;
		if (studentId) {
			loadData(studentId);
		}
	});

	function goBack() {
		goto('/');
	}

	const filteredHomework = $derived(homeworkRecords);
	const filteredExams = $derived(examRecords);
</script>

<div class="page-container parent-view">
	<header class="detail-header">
		<div class="header-badge">👨‍👩‍👧 家长视角</div>

		{#if student}
			<div class="student-info">
				<div class="avatar-large">{student.name.charAt(0)}</div>
				<div class="info-text">
					<h2 class="student-name">{student.name}</h2>
					<p class="student-meta">{student.class} · 九年级</p>
				</div>
			</div>

			<div class="header-note">
				每周自动发送学习总结
			</div>
		{/if}
	</header>

	{#if loading}
		<div class="loading-state">
			<div class="spinner"></div>
			<p>正在加载学生数据...</p>
		</div>
	{:else if student}
		<main class="detail-content">
			<div class="subject-filter">
				<span class="filter-label">学科筛选：</span>
				<button
					class={subjectFilter === null ? 'active' : ''}
					onclick={() => (subjectFilter = null)}
				>
					全部
				</button>
				{#each subjects as s (s.id)}
					<button
						class={subjectFilter === s.id ? 'active' : ''}
						onclick={() => (subjectFilter = s.id)}
					>
						{s.name}
					</button>
				{/each}
			</div>

			<div class="dashboard-grid">
				<section class="section-wide">
					<MasteryPanel masteryList={masteryList} />
				</section>

				<section class="section-half">
					<HomeworkChart records={filteredHomework} subjectFilter={subjectFilter} />
				</section>

				<section class="section-half">
					<RankingChart exams={filteredExams} subjectFilter={subjectFilter} />
				</section>

				<section class="section-half">
					<GoalPanel goals={goals} />
				</section>

				<section class="section-half">
					<CommentTimeline
						comments={comments}
						studentId={student.id}
						showInternal={false}
					/>
				</section>
			</div>

			<div class="parent-footer">
				<p>如有任何疑问，请联系孩子的班主任老师。</p>
			</div>
		</main>
	{:else}
		<div class="error-state">
			<p>未找到该学生</p>
			<button onclick={goBack}>返回首页</button>
		</div>
	{/if}
</div>

<style>
	.page-container {
		min-height: 100vh;
		background: #f3f4f6;
	}

	.parent-view .detail-header {
		background: linear-gradient(135deg, #059669 0%, #10b981 100%);
		color: #fff;
	}

	.parent-view .student-name,
	.parent-view .student-meta {
		color: #fff;
	}

	.detail-header {
		border-bottom: 1px solid #e5e7eb;
		padding: 16px 24px;
		display: flex;
		align-items: center;
		gap: 20px;
		flex-wrap: wrap;
		position: sticky;
		top: 0;
		z-index: 100;
	}

	.header-badge {
		background: rgba(255, 255, 255, 0.2);
		padding: 6px 12px;
		border-radius: 20px;
		font-size: 13px;
		font-weight: 600;
		backdrop-filter: blur(10px);
	}

	.student-info {
		display: flex;
		align-items: center;
		gap: 12px;
		flex: 1;
	}

	.avatar-large {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.25);
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 20px;
		font-weight: 700;
	}

	.info-text h2 {
		margin: 0;
		font-size: 20px;
		font-weight: 700;
	}

	.student-meta {
		margin: 2px 0 0 0;
		font-size: 13px;
		opacity: 0.9;
	}

	.header-note {
		background: rgba(255, 255, 255, 0.15);
		padding: 8px 14px;
		border-radius: 8px;
		font-size: 12px;
	}

	.loading-state {
		text-align: center;
		padding: 80px;
		color: #6b7280;
	}

	.spinner {
		width: 48px;
		height: 48px;
		border: 4px solid #e5e7eb;
		border-top-color: #10b981;
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin: 0 auto 16px;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.detail-content {
		max-width: 1400px;
		margin: 0 auto;
		padding: 24px;
	}

	.subject-filter {
		display: flex;
		gap: 8px;
		margin-bottom: 20px;
		flex-wrap: wrap;
		align-items: center;
	}

	.filter-label {
		font-size: 13px;
		color: #6b7280;
	}

	.subject-filter button {
		background: #fff;
		border: 1px solid #e5e7eb;
		padding: 6px 14px;
		border-radius: 20px;
		font-size: 13px;
		color: #374151;
		cursor: pointer;
		transition: all 0.2s;
	}

	.subject-filter button:hover {
		border-color: #a7f3d0;
		color: #059669;
	}

	.subject-filter button.active {
		background: #10b981;
		border-color: #10b981;
		color: #fff;
	}

	.dashboard-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;
	}

	.section-wide {
		grid-column: 1 / -1;
	}

	.section-half {
		min-width: 0;
	}

	.error-state {
		text-align: center;
		padding: 80px;
		color: #6b7280;
	}

	.error-state button {
		margin-top: 16px;
		background: #10b981;
		color: #fff;
		border: none;
		padding: 10px 20px;
		border-radius: 8px;
		cursor: pointer;
	}

	.parent-footer {
		margin-top: 24px;
		text-align: center;
		padding: 16px;
		background: #ecfdf5;
		border-radius: 12px;
		color: #065f46;
		font-size: 13px;
	}

	.parent-footer p {
		margin: 0;
	}

	@media (max-width: 1024px) {
		.dashboard-grid {
			grid-template-columns: 1fr;
		}

		.section-wide {
			grid-column: 1;
		}
	}

	@media (max-width: 640px) {
		.detail-header {
			padding: 12px 16px;
		}

		.detail-content {
			padding: 16px;
		}

		.avatar-large {
			width: 44px;
			height: 44px;
			font-size: 16px;
		}

		.info-text h2 {
			font-size: 18px;
		}

		.header-note {
			width: 100%;
			text-align: center;
		}
	}
</style>
