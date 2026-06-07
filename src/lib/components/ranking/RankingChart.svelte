<script lang="ts">
	import { Line } from 'svelte-chartjs';
	import {
		Chart as ChartJS,
		CategoryScale,
		LinearScale,
		PointElement,
		LineElement,
		Title,
		Tooltip,
		Legend,
		Filler
	} from 'chart.js';
	import type { ExamRecord } from '$lib/types';

	ChartJS.register(
		CategoryScale,
		LinearScale,
		PointElement,
		LineElement,
		Title,
		Tooltip,
		Legend,
		Filler
	);

	let { exams, subjectFilter = null } = $props<{
		exams: ExamRecord[];
		subjectFilter?: string | null;
	}>();

	let selectedExam = $state<ExamRecord | null>(null);
	let popupPosition = $state({ x: 0, y: 0 });

	const filteredExams = $derived.by(() => {
		if (!subjectFilter) return exams;
		return exams.filter((e: ExamRecord) => e.subjectId === subjectFilter);
	});

	const chartData = $derived.by(() => {
		const data = filteredExams;
		const labels = data.map((e: ExamRecord, i: number) => `第${i + 1}次`);
		const ranks = data.map((e: ExamRecord) => e.rank);
		const avgRanks = data.map((e: ExamRecord) => e.classAvgRank);
		const bigChanges = data.map((e: ExamRecord, i: number) => (i > 0 && Math.abs(e.rankChange) > 5 ? e.rank : null));

		const pointColors = data.map((e: ExamRecord, i: number) => {
			if (i === 0) return '#6366f1';
			return e.rankChange > 0 ? '#10b981' : e.rankChange < 0 ? '#ef4444' : '#6366f1';
		});

		return {
			labels,
			datasets: [
				{
					label: '学生排名',
					data: ranks,
					borderColor: '#6366f1',
					backgroundColor: 'rgba(99, 102, 241, 0.1)',
					pointBackgroundColor: pointColors,
					pointBorderColor: pointColors,
					pointRadius: (ctx: any) => {
						const idx = ctx.dataIndex;
						if (idx === 0) return 5;
						const exam = data[idx];
						return Math.abs(exam.rankChange) > 5 ? 7 : 4;
					},
					pointHoverRadius: 8,
					tension: 0.2,
					fill: false
				},
				{
					label: '班级平均',
					data: avgRanks,
					borderColor: '#9ca3af',
					borderDash: [5, 5],
					pointRadius: 0,
					tension: 0,
					fill: false
				}
			]
		};
	});

	const chartOptions = $derived({
		responsive: true,
		maintainAspectRatio: false,
		plugins: {
			legend: {
				position: 'top' as const,
				labels: {
					font: { size: 12 },
					usePointStyle: true
				}
			},
			tooltip: {
				enabled: true,
				callbacks: {
					title: (items: any[]) => {
						const idx = items[0].dataIndex;
						const exam = filteredExams[idx];
						return exam ? `${exam.name} (${exam.date})` : '';
					},
					label: (item: any) => {
						const idx = item.dataIndex;
						const exam = filteredExams[idx];
						if (!exam) return '';
						if (item.dataset.label === '学生排名') {
							const changeText =
								idx === 0
									? '首次考试'
									: exam.rankChange > 0
										? `↑ 上升${exam.rankChange}名`
										: exam.rankChange < 0
											? `↓ 下降${Math.abs(exam.rankChange)}名`
											: '排名不变';
							return [`排名: 第${exam.rank}名 / ${exam.classSize}人`, changeText, `分数: ${exam.score}/${exam.fullScore}`];
						}
						return `班级平均排名: 第${exam.classAvgRank}名`;
					}
				}
			}
		},
		scales: {
			y: {
				reverse: true,
				beginAtZero: false,
				title: {
					display: true,
					text: '班级排名'
				},
				grid: { color: '#f3f4f6' }
			},
			x: {
				grid: { display: false }
			}
		},
		onClick: (_evt: any, elements: any[], chart: any) => {
			if (elements.length > 0) {
				const idx = elements[0].index;
				const exam = filteredExams[idx];
				if (exam && Math.abs(exam.rankChange) > 5) {
					const rect = chart.canvas.getBoundingClientRect();
					const x = elements[0].element.x;
					const y = elements[0].element.y;
					popupPosition = { x: rect.left + x, y: rect.top + y };
					selectedExam = exam;
				}
			}
		}
	});

	function closePopup() {
		selectedExam = null;
	}
</script>

<div class="ranking-panel">
	<h3 class="panel-title">📈 测试排名变化</h3>

	<div class="legend-hint">
		<span class="hint-item"><span class="dot dot-green"></span> 排名上升</span>
		<span class="hint-item"><span class="dot dot-red"></span> 排名下降</span>
		<span class="hint-item"><span class="dot dot-big"></span> 变动超5名（点击查看详情）</span>
	</div>

	<div class="chart-container">
		<Line data={chartData} options={chartOptions} />
	</div>
</div>

{#if selectedExam}
	<div class="exam-popup-overlay" onclick={closePopup}>
		<div class="exam-popup" onclick={(e) => e.stopPropagation()}>
			<button class="close-btn" onclick={closePopup}>×</button>
			<h4>{selectedExam.name}</h4>
			<div class="popup-date">{selectedExam.date}</div>
			<div class="popup-stats">
				<div class="stat">
					<span class="stat-label">分数</span>
					<span class="stat-value">{selectedExam.score}/{selectedExam.fullScore}</span>
				</div>
				<div class="stat">
					<span class="stat-label">排名</span>
					<span class="stat-value">
						第{selectedExam.rank}名
						{#if Math.abs(selectedExam.rankChange) > 0}
							<span class:rank-up={selectedExam.rankChange > 0} class:rank-down={selectedExam.rankChange < 0}>
								{selectedExam.rankChange > 0 ? '↑' : '↓'}{Math.abs(selectedExam.rankChange)}
							</span>
						{/if}
					</span>
				</div>
			</div>
			<div class="popup-analysis">
				<strong>试卷分析：</strong>
				<p>{selectedExam.analysis}</p>
			</div>
		</div>
	</div>
{/if}

<style>
	.ranking-panel {
		background: #f9fafb;
		border-radius: 16px;
		padding: 20px;
	}

	.panel-title {
		font-size: 18px;
		font-weight: 700;
		color: #111827;
		margin: 0 0 12px 0;
	}

	.legend-hint {
		display: flex;
		gap: 16px;
		flex-wrap: wrap;
		margin-bottom: 12px;
		font-size: 12px;
		color: #6b7280;
	}

	.hint-item {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		display: inline-block;
	}

	.dot-green {
		background: #10b981;
	}

	.dot-red {
		background: #ef4444;
	}

	.dot-big {
		width: 14px;
		height: 14px;
		border: 2px solid #6366f1;
		background: transparent;
	}

	.chart-container {
		height: 300px;
		position: relative;
	}

	.exam-popup-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.4);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		backdrop-filter: blur(2px);
	}

	.exam-popup {
		background: #fff;
		border-radius: 16px;
		padding: 24px;
		max-width: 420px;
		width: 90%;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
		position: relative;
		animation: popIn 0.2s ease;
	}

	@keyframes popIn {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}

	.close-btn {
		position: absolute;
		top: 12px;
		right: 16px;
		background: none;
		border: none;
		font-size: 28px;
		cursor: pointer;
		color: #9ca3af;
		line-height: 1;
		padding: 0;
	}

	.close-btn:hover {
		color: #374151;
	}

	.exam-popup h4 {
		margin: 0 0 4px 0;
		font-size: 18px;
		color: #111827;
	}

	.popup-date {
		color: #6b7280;
		font-size: 13px;
		margin-bottom: 16px;
	}

	.popup-stats {
		display: flex;
		gap: 20px;
		margin-bottom: 16px;
	}

	.stat {
		flex: 1;
		background: #f9fafb;
		padding: 12px;
		border-radius: 8px;
		text-align: center;
	}

	.stat-label {
		display: block;
		font-size: 12px;
		color: #6b7280;
		margin-bottom: 4px;
	}

	.stat-value {
		font-size: 20px;
		font-weight: 700;
		color: #111827;
	}

	.rank-up {
		color: #10b981;
		font-size: 14px;
		margin-left: 4px;
	}

	.rank-down {
		color: #ef4444;
		font-size: 14px;
		margin-left: 4px;
	}

	.popup-analysis strong {
		color: #374151;
		font-size: 14px;
	}

	.popup-analysis p {
		margin: 6px 0 0 0;
		color: #4b5563;
		font-size: 14px;
		line-height: 1.6;
	}

	@media (max-width: 640px) {
		.chart-container {
			height: 240px;
		}
	}
</style>
