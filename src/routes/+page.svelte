<script lang="ts">
	import { onMount } from 'svelte';
	import ClassHealthCard from '$lib/components/ClassHealthCard.svelte';
	import StudentCard from '$lib/components/StudentCard.svelte';
	import type { Student, ClassHealth, MasteryData } from '$lib/types';
	import { fetchStudents, fetchClassHealth, fetchMasteryData } from '$lib/api';

	let students = $state<Student[]>([]);
	let classHealth = $state<ClassHealth | null>(null);
	let masteryCache = $state<Map<string, MasteryData[]>>(new Map());
	let searchQuery = $state('');
	let filterClass = $state<string>('all');
	let loading = $state(true);

	const classes = $derived.by(() => {
		const set = new Set(students.map((s) => s.class));
		return ['all', ...Array.from(set).sort()];
	});

	const filteredStudents = $derived.by(() => {
		let result = students;
		if (filterClass !== 'all') {
			result = result.filter((s) => s.class === filterClass);
		}
		if (searchQuery.trim()) {
			const q = searchQuery.trim().toLowerCase();
			result = result.filter((s) => s.name.toLowerCase().includes(q));
		}
		return result;
	});

	async function loadAllData() {
		loading = true;
		try {
			const [studentList, health] = await Promise.all([
				fetchStudents(),
				fetchClassHealth()
			]);
			students = studentList;
			classHealth = health;

			const cache = new Map<string, MasteryData[]>();
			const batchSize = 20;
			for (let i = 0; i < studentList.length; i += batchSize) {
				const batch = studentList.slice(i, i + batchSize);
				await Promise.all(
					batch.map(async (s) => {
						const mastery = await fetchMasteryData(s.id);
						cache.set(s.id, mastery);
					})
				);
			}
			masteryCache = cache;
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		loadAllData();
	});
</script>

<div class="page-container">
	<header class="page-header">
		<div class="header-content">
			<h1 class="page-title">📚 学生学习进度看板</h1>
			<p class="page-subtitle">K12 在线辅导 · 班级教学管理中心</p>
		</div>
		<div class="view-switch">
			<a href="/" class="active">教师视角</a>
		</div>
	</header>

	<main class="page-main">
		{#if classHealth}
			<ClassHealthCard data={classHealth} />
		{/if}

		<div class="toolbar">
			<div class="search-box">
				<input
					type="text"
					placeholder="搜索学生姓名..."
					bind:value={searchQuery}
				/>
			</div>
			<div class="filter-class">
				<select bind:value={filterClass}>
					{#each classes as cls (cls)}
						<option value={cls}>{cls === 'all' ? '全部班级' : cls}</option>
					{/each}
				</select>
			</div>
			<div class="student-count">
				共 {filteredStudents.length} 名学生
			</div>
		</div>

		{#if loading}
			<div class="loading-state">
				<div class="spinner"></div>
				<p>正在加载学生数据...</p>
			</div>
		{:else}
			<div class="student-grid">
				{#each filteredStudents as student (student.id)}
					{#if masteryCache.has(student.id)}
						<StudentCard {student} masteryList={masteryCache.get(student.id)!} />
					{/if}
				{/each}
			</div>

			{#if filteredStudents.length === 0}
				<div class="empty-state">
					<p>没有找到匹配的学生</p>
				</div>
			{/if}
		{/if}
	</main>
</div>

<style>
	.page-container {
		min-height: 100vh;
		background: #f3f4f6;
	}

	.page-header {
		background: #fff;
		border-bottom: 1px solid #e5e7eb;
		padding: 20px 24px;
		display: flex;
		justify-content: space-between;
		align-items: center;
	}

	.header-content h1 {
		margin: 0;
		font-size: 22px;
		font-weight: 700;
		color: #111827;
	}

	.page-subtitle {
		margin: 4px 0 0 0;
		font-size: 13px;
		color: #6b7280;
	}

	.view-switch {
		display: flex;
		gap: 8px;
	}

	.view-switch a {
		padding: 6px 14px;
		border-radius: 8px;
		font-size: 13px;
		color: #6b7280;
	}

	.view-switch a.active {
		background: #eef2ff;
		color: #6366f1;
		font-weight: 600;
	}

	.page-main {
		max-width: 1400px;
		margin: 0 auto;
		padding: 24px;
	}

	.toolbar {
		display: flex;
		gap: 12px;
		align-items: center;
		margin: 20px 0;
		flex-wrap: wrap;
	}

	.search-box {
		flex: 1;
		min-width: 200px;
	}

	.search-box input {
		width: 100%;
		padding: 10px 16px;
		border: 1px solid #e5e7eb;
		border-radius: 8px;
		font-size: 14px;
		outline: none;
		background: #fff;
	}

	.search-box input:focus {
		border-color: #6366f1;
		box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
	}

	.filter-class select {
		padding: 10px 14px;
		border: 1px solid #e5e7eb;
		border-radius: 8px;
		font-size: 14px;
		background: #fff;
		outline: none;
		cursor: pointer;
	}

	.student-count {
		font-size: 13px;
		color: #6b7280;
		margin-left: auto;
	}

	.student-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
		gap: 16px;
	}

	.loading-state {
		text-align: center;
		padding: 60px;
		color: #6b7280;
	}

	.spinner {
		width: 40px;
		height: 40px;
		border: 3px solid #e5e7eb;
		border-top-color: #6366f1;
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin: 0 auto 16px;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.empty-state {
		text-align: center;
		padding: 60px;
		color: #9ca3af;
	}

	@media (max-width: 768px) {
		.page-header {
			flex-direction: column;
			gap: 12px;
			align-items: flex-start;
		}

		.page-main {
			padding: 16px;
		}

		.student-grid {
			grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
			gap: 12px;
		}
	}

	@media (max-width: 480px) {
		.student-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
