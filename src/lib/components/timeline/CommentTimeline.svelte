<script lang="ts">
	import type { Comment } from '$lib/types';
	import { addComment } from '$lib/api';

	let { comments: propComments, studentId, showInternal = true } = $props<{
		comments: Comment[];
		studentId: string;
		showInternal?: boolean;
	}>();

	let localComments = $state<Comment[]>([]);
	let newComment = $state('');
	let isInternal = $state(false);
	let studentName = $state('同学');

	const allComments = $derived.by(() => [...localComments, ...propComments]);

	const displayComments = $derived.by(() => {
		if (showInternal) return allComments;
		return allComments.filter((c) => !c.isInternal);
	});

	function formatTime(iso: string): string {
		const d = new Date(iso);
		const now = new Date();
		const diffMs = now.getTime() - d.getTime();
		const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

		if (diffDays === 0) {
			const hours = d.getHours().toString().padStart(2, '0');
			const mins = d.getMinutes().toString().padStart(2, '0');
			return `今天 ${hours}:${mins}`;
		}
		if (diffDays === 1) return '昨天';
		if (diffDays < 7) return `${diffDays}天前`;
		return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
	}

	async function submitComment() {
		if (!newComment.trim()) return;

		const content = newComment.trim();
		const mentions = extractMentions(content);

		const comment = await addComment(studentId, '我', content, isInternal, mentions);
		localComments = [comment, ...localComments];
		newComment = '';
	}

	function extractMentions(text: string): string[] {
		const matches = text.match(/@(\S+)/g);
		if (!matches) return [];
		return matches.map((m) => m.slice(1));
	}

	function insertMention() {
		newComment += `@${studentName} `;
	}
</script>

<div class="timeline-panel">
	<h3 class="panel-title">💬 教师评语时间线</h3>

	<div class="comment-input">
		<textarea
			bind:value={newComment}
			placeholder="写点什么... 支持 emoji 和 @学生"
			rows={2}
		></textarea>
		<div class="input-actions">
			<label class="internal-toggle">
				<input type="checkbox" bind:checked={isInternal} />
				<span>内部评语</span>
			</label>
			<button class="mention-btn" onclick={insertMention}>@学生</button>
			<button class="submit-btn" onclick={submitComment} disabled={!newComment.trim()}>
				发布
			</button>
		</div>
	</div>

	<div class="timeline-list">
		{#if displayComments.length === 0}
			<div class="empty-state">暂无评语</div>
		{:else}
			{#each displayComments as comment (comment.id)}
				<div class="timeline-item">
					<div class="timeline-dot"></div>
					<div class="timeline-content">
						<div class="comment-header">
							<span class="teacher-name">{comment.teacherName}</span>
							{#if comment.isInternal}
								<span class="internal-badge">内部</span>
							{/if}
							<span class="comment-time">{formatTime(comment.timestamp)}</span>
						</div>
						<p class="comment-text">{comment.content}</p>
						{#if comment.mentions.length > 0}
							<div class="mentions">
								{#each comment.mentions as m (m)}
									<span class="mention-tag">@{m}</span>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			{/each}
		{/if}
	</div>
</div>

<style>
	.timeline-panel {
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

	.comment-input {
		background: #fff;
		border-radius: 10px;
		padding: 12px;
		margin-bottom: 20px;
		border: 1px solid #e5e7eb;
	}

	.comment-input textarea {
		width: 100%;
		border: none;
		outline: none;
		resize: none;
		font-size: 14px;
		font-family: inherit;
		color: #374151;
		background: transparent;
	}

	.comment-input textarea::placeholder {
		color: #9ca3af;
	}

	.input-actions {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 8px;
	}

	.internal-toggle {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		color: #6b7280;
		cursor: pointer;
	}

	.mention-btn {
		background: #eef2ff;
		color: #6366f1;
		border: none;
		padding: 6px 12px;
		border-radius: 6px;
		font-size: 12px;
		cursor: pointer;
		margin-right: 8px;
	}

	.mention-btn:hover {
		background: #e0e7ff;
	}

	.submit-btn {
		background: #6366f1;
		color: #fff;
		border: none;
		padding: 6px 18px;
		border-radius: 6px;
		font-size: 13px;
		cursor: pointer;
	}

	.submit-btn:disabled {
		background: #c7d2fe;
		cursor: not-allowed;
	}

	.timeline-list {
		display: flex;
		flex-direction: column;
		gap: 0;
	}

	.empty-state {
		text-align: center;
		color: #9ca3af;
		padding: 30px;
		font-size: 14px;
	}

	.timeline-item {
		display: flex;
		gap: 12px;
		padding: 12px 0;
		position: relative;
	}

	.timeline-item:not(:last-child)::after {
		content: '';
		position: absolute;
		left: 5px;
		top: 30px;
		bottom: 0;
		width: 2px;
		background: #e5e7eb;
	}

	.timeline-dot {
		width: 12px;
		height: 12px;
		border-radius: 50%;
		background: #6366f1;
		flex-shrink: 0;
		margin-top: 4px;
		border: 2px solid #fff;
		box-shadow: 0 0 0 2px #c7d2fe;
		z-index: 1;
	}

	.timeline-content {
		flex: 1;
		background: #fff;
		border-radius: 10px;
		padding: 12px 14px;
		border: 1px solid #f0f0f0;
	}

	.comment-header {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 6px;
	}

	.teacher-name {
		font-weight: 600;
		font-size: 14px;
		color: #1f2937;
	}

	.internal-badge {
		background: #fef3c7;
		color: #92400e;
		font-size: 10px;
		padding: 2px 6px;
		border-radius: 4px;
		font-weight: 500;
	}

	.comment-time {
		margin-left: auto;
		font-size: 12px;
		color: #9ca3af;
	}

	.comment-text {
		margin: 0;
		font-size: 14px;
		color: #374151;
		line-height: 1.5;
		white-space: pre-wrap;
	}

	.mentions {
		margin-top: 8px;
		display: flex;
		gap: 6px;
		flex-wrap: wrap;
	}

	.mention-tag {
		background: #eef2ff;
		color: #6366f1;
		font-size: 11px;
		padding: 2px 8px;
		border-radius: 10px;
	}

	@media (max-width: 640px) {
		.input-actions {
			flex-wrap: wrap;
			gap: 8px;
		}
	}
</style>
