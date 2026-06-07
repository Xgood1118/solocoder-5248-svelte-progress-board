<script lang="ts">
	import { Bar } from 'svelte-chartjs';
	import {
		Chart as ChartJS,
		CategoryScale,
		LinearScale,
		BarElement,
		Title,
		Tooltip,
		Legend
	} from 'chart.js';
	import type { HomeworkRecord } from '$lib/types';

	ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

	let { records, subjectFilter = null } = $props<{
		records: HomeworkRecord[];
		subjectFilter?: string | null;
	}>();

	const chartData = $derived.by(() => {
		const filtered = subjectFilter
			? records.filter((r: HomeworkRecord) => r.subjectId === subjectFilter)
			: records;

		const dateMap = new Map<string, { submitted: number; late: number; missing: number; madeUp: number }>();

		for (const r of filtered) {
			const existing = dateMap.get(r.date) || { submitted: 0, late: 0, missing: 0, madeUp: 0 };
			existing.submitted += r.submitted;
			existing.late += r.late;
			existing.missing += r.missing;
			existing.madeUp += r.madeUp;
			dateMap.set(r.date, existing);
		}

		const dates = Array.from(dateMap.keys()).sort();
		const submitted: number[] = [];
		const late: number[] = [];
		const missing: number[] = [];
		const madeUp: number[] = [];

		for (const d of dates) {
			const v = dateMap.get(d)!;
			submitted.push(v.submitted);
			late.push(v.late);
			missing.push(v.missing);
			madeUp.push(v.madeUp);
		}

		const labelDates = dates.map((d) => {
			const parts = d.split('-');
			return `${parts[1]}/${parts[2]}`;
		});

		return {
			labels: labelDates,
			datasets: [
				{
					label: '已提交',
					data: submitted,
					backgroundColor: '#10b981',
					stack: 'stack0',
					borderRadius: 0
				},
				{
					label: '迟交',
					data: late,
					backgroundColor: '#f59e0b',
					stack: 'stack0'
				},
				{
					label: '缺交',
					data: missing,
					backgroundColor: '#ef4444',
					stack: 'stack0'
				},
				{
					label: '补交',
					data: madeUp,
					backgroundColor: '#3b82f6',
					stack: 'stack0'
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
					usePointStyle: true,
					pointStyle: 'circle'
				}
			},
			tooltip: {
				mode: 'index' as const,
				intersect: false
			}
		},
		scales: {
			x: {
				stacked: true,
				grid: { display: false },
				ticks: {
					maxRotation: 45,
					minRotation: 0,
					font: { size: 10 }
				}
			},
			y: {
				stacked: true,
				beginAtZero: true,
				ticks: { stepSize: 2 },
				grid: { color: '#f3f4f6' },
				title: {
					display: true,
					text: '作业数量'
				}
			}
		},
		interaction: {
			mode: 'nearest' as const,
			axis: 'x' as const,
			intersect: false
		}
	});
</script>

<div class="homework-panel">
	<h3 class="panel-title">📝 近30天作业完成情况</h3>
	<div class="chart-container">
		<Bar data={chartData} options={chartOptions} />
	</div>
</div>

<style>
	.homework-panel {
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

	.chart-container {
		height: 300px;
		position: relative;
	}

	@media (max-width: 640px) {
		.chart-container {
			height: 240px;
		}
	}
</style>
