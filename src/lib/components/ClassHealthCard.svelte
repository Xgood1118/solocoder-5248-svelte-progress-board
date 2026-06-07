<script lang="ts">
	import type { ClassHealth } from '$lib/types';

	let { data } = $props<{ data: ClassHealth }>();

	const masteryColor = $derived.by(() => {
		if (data.avgMastery >= 80) return '#10b981';
		if (data.avgMastery >= 60) return '#f59e0b';
		return '#ef4444';
	});
</script>

<div class="health-card">
	<h3 class="card-title">🏫 班级整体健康度</h3>

	<div class="health-stats">
		<div class="stat-item main-stat">
			<div class="stat-label">全班平均掌握度</div>
			<div class="stat-value" style:color={masteryColor}>
				{data.avgMastery}%
			</div>
			<div class="stat-bar">
				<div
					class="stat-bar-fill"
					style:width={`${data.avgMastery}%`}
					style:background-color={masteryColor}
				></div>
			</div>
		</div>

		<div class="stat-item">
			<div class="stat-label">⚠️ 待关注学生</div>
			<div class="stat-value warning">
				{data.studentsToWatch}
				<span class="stat-unit">人</span>
			</div>
			<div class="stat-desc">掌握度低于60%</div>
		</div>

		<div class="stat-item">
			<div class="stat-label">🌟 本周进步最大</div>
			<div class="stat-value highlight">
				{data.mostImprovedStudent.name}
			</div>
			<div class="stat-desc">
				<span class="improvement">
					↑ {data.mostImprovedStudent.improvement}%
				</span>
			</div>
		</div>

		<div class="stat-item">
			<div class="stat-label">📈 进步最大学科</div>
			<div class="stat-value highlight">
				{data.mostImprovedSubject.name}
			</div>
			<div class="stat-desc">
				<span class="improvement">
					↑ {data.mostImprovedSubject.improvement}%
				</span>
			</div>
		</div>
	</div>
</div>

<style>
	.health-card {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		border-radius: 16px;
		padding: 24px;
		color: #fff;
		box-shadow: 0 8px 32px rgba(102, 126, 234, 0.3);
	}

	.card-title {
		font-size: 20px;
		font-weight: 700;
		margin: 0 0 20px 0;
	}

	.health-stats {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr 1fr;
		gap: 20px;
	}

	.stat-item {
		background: rgba(255, 255, 255, 0.15);
		border-radius: 12px;
		padding: 16px;
		backdrop-filter: blur(10px);
	}

	.stat-item.main-stat {
		background: rgba(255, 255, 255, 0.2);
	}

	.stat-label {
		font-size: 13px;
		opacity: 0.9;
		margin-bottom: 8px;
	}

	.stat-value {
		font-size: 32px;
		font-weight: 700;
		line-height: 1.2;
	}

	.stat-value.warning {
		color: #fde68a;
	}

	.stat-value.highlight {
		font-size: 18px;
	}

	.stat-unit {
		font-size: 14px;
		font-weight: 500;
		opacity: 0.8;
	}

	.stat-bar {
		height: 8px;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 4px;
		overflow: hidden;
		margin-top: 12px;
	}

	.stat-bar-fill {
		height: 100%;
		border-radius: 4px;
		transition: width 0.5s ease;
	}

	.stat-desc {
		font-size: 12px;
		opacity: 0.85;
		margin-top: 6px;
	}

	.improvement {
		color: #bbf7d0;
		font-weight: 600;
	}

	@media (max-width: 1024px) {
		.health-stats {
			grid-template-columns: repeat(2, 1fr);
		}

		.stat-item.main-stat {
			grid-column: span 2;
		}
	}

	@media (max-width: 640px) {
		.health-stats {
			grid-template-columns: 1fr;
		}

		.stat-item.main-stat {
			grid-column: span 1;
		}

		.stat-value {
			font-size: 28px;
		}
	}
</style>
