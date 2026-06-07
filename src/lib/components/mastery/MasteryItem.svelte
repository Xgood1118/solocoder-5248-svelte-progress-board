<script lang="ts">
	import type { MasteryData } from '$lib/types';

	let { data } = $props<{ data: MasteryData }>();

	const color = $derived.by(() => {
		if (!data.hasData) return '#9ca3af';
		if (data.masteryPercent >= 80) return '#10b981';
		if (data.masteryPercent >= 60) return '#f59e0b';
		return '#ef4444';
	});

	const circumference = $derived(data.hasData ? (data.masteryPercent / 100) * 180 : 0);

	const strokeDasharray = $derived.by(() => {
		const total = 2 * Math.PI * 45;
		const filled = (circumference / 180) * Math.PI * 45;
		return `${filled} ${total}`;
	});
</script>

<div class="mastery-item">
	<div class="subject-header">
		<span class="subject-name">{data.subjectName}</span>
	</div>

	<div class="mastery-content">
		<div class="gauge-container">
			<svg viewBox="0 0 100 60" class="gauge-svg">
				<path
					d="M 10 50 A 40 40 0 0 1 90 50"
					fill="none"
					stroke="#e5e7eb"
					stroke-width="8"
					stroke-linecap="round"
				/>
				{#if data.hasData}
					<path
						d="M 10 50 A 40 40 0 0 1 90 50"
						fill="none"
						stroke={color}
						stroke-width="8"
						stroke-linecap="round"
						style="stroke-dasharray: {strokeDasharray}; transform: rotate(0deg); transform-origin: 50px 50px;"
					/>
				{/if}
			</svg>
			<div class="gauge-value" style:color={color}>
				{#if data.hasData}
					{data.masteryPercent}%
				{:else}
					暂无数据
				{/if}
			</div>
		</div>

		<div class="details">
			<div class="progress-row">
				<span class="progress-label">测试成绩</span>
				<div class="progress-bar">
					<div
						class="progress-fill"
						style:width={data.hasData ? `${data.testScore}%` : '0%'}
						style:background-color={color}
					></div>
				</div>
				<span class="progress-value">{data.hasData ? data.testScore : '-'}</span>
			</div>
			<div class="progress-row">
				<span class="progress-label">作业正确率</span>
				<div class="progress-bar">
					<div
						class="progress-fill"
						style:width={data.hasData ? `${data.homeworkAccuracy}%` : '0%'}
						style:background-color={color}
					></div>
				</div>
				<span class="progress-value">{data.hasData ? data.homeworkAccuracy + '%' : '-'}</span>
			</div>
			<div class="progress-row">
				<span class="progress-label">上课时长</span>
				<div class="progress-bar">
					<div
						class="progress-fill"
						style:width={data.hasData ? `${Math.min(100, (data.classHours / 30) * 100)}%` : '0%'}
						style:background-color={color}
					></div>
				</div>
				<span class="progress-value">{data.hasData ? data.classHours + 'h' : '-'}</span>
			</div>
		</div>
	</div>
</div>

<style>
	.mastery-item {
		background: #fff;
		border-radius: 12px;
		padding: 16px 20px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
		border: 1px solid #f0f0f0;
	}

	.subject-header {
		margin-bottom: 12px;
	}

	.subject-name {
		font-size: 16px;
		font-weight: 600;
		color: #1f2937;
	}

	.mastery-content {
		display: flex;
		gap: 24px;
		align-items: center;
	}

	.gauge-container {
		position: relative;
		width: 100px;
		height: 60px;
		flex-shrink: 0;
	}

	.gauge-svg {
		width: 100%;
		height: 100%;
	}

	.gauge-value {
		position: absolute;
		bottom: 2px;
		left: 50%;
		transform: translateX(-50%);
		font-size: 14px;
		font-weight: 700;
		white-space: nowrap;
	}

	.details {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
	}

	.progress-row {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.progress-label {
		font-size: 12px;
		color: #6b7280;
		width: 70px;
		flex-shrink: 0;
	}

	.progress-bar {
		flex: 1;
		height: 8px;
		background: #f3f4f6;
		border-radius: 4px;
		overflow: hidden;
		min-width: 60px;
	}

	.progress-fill {
		height: 100%;
		border-radius: 4px;
		transition: width 0.3s ease;
	}

	.progress-value {
		font-size: 12px;
		color: #374151;
		width: 45px;
		text-align: right;
		flex-shrink: 0;
	}

	@media (max-width: 640px) {
		.mastery-content {
			flex-direction: column;
			gap: 12px;
		}

		.details {
			width: 100%;
		}
	}
</style>
