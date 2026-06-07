<script lang="ts">
	import type { Student, MasteryData } from '$lib/types';

	let { student, masteryList } = $props<{
		student: Student;
		masteryList: MasteryData[];
	}>();

	const avgMastery = $derived.by(() => {
		const valid = masteryList.filter((m: MasteryData) => m.hasData);
		if (valid.length === 0) return null;
		return Math.round(
			valid.reduce((sum: number, m: MasteryData) => sum + m.masteryPercent, 0) / valid.length
		);
	});

	const masteryColor = $derived.by(() => {
		const avg = avgMastery;
		if (avg === null) return '#9ca3af';
		if (avg >= 80) return '#10b981';
		if (avg >= 60) return '#f59e0b';
		return '#ef4444';
	});

	const isWarning = $derived.by(() => {
		const avg = avgMastery;
		return avg !== null && avg < 60;
	});
</script>

<a href={`/student/${student.id}`} class="student-card" class:warning={isWarning}>
	<div class="student-header">
		<div class="avatar" style:background-color={masteryColor}>
			{student.name.charAt(0)}
		</div>
		<div class="student-info">
			<div class="student-name">{student.name}</div>
			<div class="student-class">{student.class}</div>
		</div>
		<div class="mastery-badge" style:background-color={masteryColor}>
			{avgMastery !== null ? `${avgMastery}%` : '暂无'}
		</div>
	</div>

	<div class="subject-mini-list">
		{#each masteryList as m (m.subjectId)}
			<div class="subject-mini">
				<span class="subject-name">{m.subjectName}</span>
				<div class="mini-bar">
					<div
						class="mini-bar-fill"
						style:width={m.hasData ? `${m.masteryPercent}%` : '0%'}
						style:background-color={
							m.hasData
								? m.masteryPercent >= 80
									? '#10b981'
									: m.masteryPercent >= 60
										? '#f59e0b'
										: '#ef4444'
								: '#e5e7eb'
						}
					></div>
				</div>
			</div>
		{/each}
	</div>
</a>

<style>
	.student-card {
		display: block;
		background: #fff;
		border-radius: 12px;
		padding: 16px;
		border: 1px solid #f0f0f0;
		transition: all 0.2s ease;
		text-decoration: none;
		color: inherit;
	}

	.student-card:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
		border-color: #e5e7eb;
	}

	.student-card.warning {
		border-color: #fecaca;
		background: linear-gradient(135deg, #fff 0%, #fef2f2 100%);
	}

	.student-header {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 14px;
	}

	.avatar {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		color: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: 700;
		font-size: 16px;
		flex-shrink: 0;
	}

	.student-info {
		flex: 1;
		min-width: 0;
	}

	.student-name {
		font-weight: 600;
		font-size: 15px;
		color: #1f2937;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.student-class {
		font-size: 12px;
		color: #9ca3af;
	}

	.mastery-badge {
		color: #fff;
		font-size: 13px;
		font-weight: 700;
		padding: 4px 10px;
		border-radius: 20px;
		flex-shrink: 0;
	}

	.subject-mini-list {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.subject-mini {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.subject-name {
		font-size: 11px;
		color: #6b7280;
		width: 36px;
		flex-shrink: 0;
	}

	.mini-bar {
		flex: 1;
		height: 5px;
		background: #f3f4f6;
		border-radius: 3px;
		overflow: hidden;
	}

	.mini-bar-fill {
		height: 100%;
		border-radius: 3px;
		transition: width 0.3s ease;
	}

	@media (max-width: 640px) {
		.student-card {
			padding: 12px;
		}

		.avatar {
			width: 36px;
			height: 36px;
			font-size: 14px;
		}
	}
</style>
