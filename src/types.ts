export interface ProgressEntry {
	date: string; // YYYY-MM-DD
	pagesCompleted: number; // página alcançada nesse registro
}

export interface Book {
	id: string;
	name: string;
	totalPages: number;
	startPage: number;
	progressEntries: ProgressEntry[];
	createdAt: string;
}
