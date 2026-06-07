<script lang="ts">
	import type { Goal } from '$lib/types';

	let { goals } = $props<{ goals: Goal[] }>();

	function getSubjectName(id?: string): string {
		const map: Record<string, string> = {
			math: '数学',
			chinese: '语文',
			english: '英语',
			physics: '物理',
			chemistry: '化学'
		};
		return id ? map[id] || id : '综合';
	}

	const statusText = $derived((completed: boolean) => (completed ? '✅ 达成' : '❌ 未达成'));

	const completionRate = $derived((goal: Goal) => {
		if (goal.weeklyProgress.length === 0) return 0;
		const completed = goal.weeklyProgress.filter((w) => w.completed).length;
		return Math.round((completed / goal.weeklyProgress.length) * 100);
	});
</script>

<div class="goal-panel">
	<h3 class="panel-title">🎯 学生自主目标</h3>

	{#if goals.length === 0}
		<div class="empty-state">暂无目标</div>
	{:else}
		<div class="goal-list">
			{#each goals as goal (goal.id)}
				<div class="goal-card">
					<div class="goal-header">
						<span class="goal-subject">{getSubjectName(goal.subjectId)}</span>
						<span class="goal-type">
							{goal.type === 'score' ? '分数目标' : goal.type === 'count' ? '数量目标' : '其他目标'}
						</span>
					</div>
					<h4 class="goal-title">{goal.title}</h4>
					<p class="goal-desc">{goal.description}</p>

					<div class="goal-progress">
						<div class="progress-bar">
							<div
							class="progress-fill"
							style:width={`${completionRate(goal)}%`}
							style:background-color={completionRate(goal) >= 60 ? '#10b981' : '#f59e0b'}
						></div>
					</div>
					<span class="progress-text">{completionRate(goal)}% 达成率</span>
					</div>

					<div class="weekly-list">
						<div class="weekly-label">周进度</div>
						<div class="weekly-items">
							{#each goal.weeklyProgress as week (week.weekStart)}
								<div class="weekly-item" title={`${week.weekStart} ~ ${week.weekEnd}: ${statusText(week.completed)}`}>
									<div class="weekly-dot" class:completed={week.completed}>
										{week.completed ? '✓' : '✗'}
									</div>
									<div class="weekly-date">{week.weekEnd.slice(5)}</div>
								</div>
							{/each}
						</div>
					</div>

					<div class="goal-footer">
						<span class="deadline">截止: {goal.deadline}</span>
					</div>
				</div>
			{/each}
		</div>
	{/if}

	<div class="parent-note">
		📧 每周自动发送学习总结给家长
	</div>
</div>

<style>
	.goal-panel {
		background: #f9fafb;
		border-radius: 16px;
		padding: 20px;
	}

	.panel-title {
		font-size: 18px;
		font-weight: 700;
		color: #111827;
		margin: 0 0 16px 0;
	}

	.empty-state {
		text-align: center;
		color: #9ca3af;
		padding: 30px;
		font-size: 14px;
	}

	.goal-list {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.goal-card {
		background: #fff;
		border-radius: 12px;
		padding: 16px;
		border: 1px solid #f0f0f0;
	}

	.goal-header {
		display: flex;
		gap: 8px;
		margin-bottom: 8px;
	}

	.goal-subject {
		background: #eef2ff;
		color: #6366f1;
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 4px;
		font-weight: 500;
	}

	.goal-type {
		background: #f0fdf4;
		color: #16a34a;
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 4px;
		font-weight: 500;
	}

	.goal-title {
		margin: 0 0 4px 0;
		font-size: 15px;
		font-weight: 600;
		color: #1f2937;
	}

	.goal-desc {
		margin: 0 0 12px 0;
		font-size: 13px;
		color: #6b7280;
	}

	.goal-progress {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-bottom: 12px;
	}

	.progress-bar {
		flex: 1;
		height: 6px;
		background: #f3f4f6;
		border-radius: 3px;
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		border-radius: 3px;
		transition: width 0.3s ease;
	}

	.progress-text {
		font-size: 12px;
		color: #6b7280;
		font-weight: 500;
		width: 60px;
		text-align: right;
	}

	.weekly-list {
		margin-bottom: 12px;
	}

	.weekly-label {
		font-size: 12px;
		color: #6b7280;
		margin-bottom: 6px;
	}

	.weekly-items {
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}

	.weekly-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
	}

	.weekly-dot {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: #f3f4f6;
		color: #9ca3af;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 12px;
		font-weight: 700;
	}

	.weekly-dot.completed {
		background: #dcfce7;
		color: #16a34a;
	}

	.weekly-date {
		font-size: 10px;
		color: #9ca3af;
	}

	.goal-footer {
		border-top: 1px solid #f3f4f6;
		padding-top: 10px;
	}

	.deadline {
		font-size: 12px;
		color: #9ca3af;
	}

	.parent-note {
		margin-top: 14px;
		padding: 10px 14px;
		background: #fef3c7;
		color: #92400e;
		border-radius: 8px;
		font-size: 12px;
		text-align: center;
	}

	@media (max-width: 640px) {
		.weekly-items {
			justify-content: space-between;
		}
	}
</style>
