<script lang="ts">
	import MasteryItem from './MasteryItem.svelte';
	import type { MasteryData } from '$lib/types';

	let { masteryList } = $props<{ masteryList: MasteryData[] }>();
</script>

<div class="mastery-panel">
	<h3 class="panel-title">📊 学科掌握度</h3>
	<div class="mastery-grid">
		{#each masteryList as item (item.subjectId)}
			<MasteryItem data={item} />
		{/each}
	</div>
</div>

<style>
	.mastery-panel {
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

	.mastery-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 16px;
	}

	@media (max-width: 640px) {
		.mastery-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
