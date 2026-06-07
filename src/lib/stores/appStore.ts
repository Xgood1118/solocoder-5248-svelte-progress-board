import type { ViewMode } from '$lib/types';

class AppState {
	viewMode = $state<ViewMode>('teacher');
	currentStudentId = $state<string | null>(null);
	selectedSubject = $state<string | null>(null);
	showInternalComments = $derived(this.viewMode === 'teacher');
}

export const appState = new AppState();
