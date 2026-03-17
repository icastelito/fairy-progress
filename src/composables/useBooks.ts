import { ref, watch } from "vue";
import type { Book } from "@/types";

const STORAGE_KEY = "fairy-progress-books";

function loadBooks(): Book[] {
	const raw = localStorage.getItem(STORAGE_KEY);
	if (!raw) return [];
	try {
		return JSON.parse(raw) as Book[];
	} catch {
		return [];
	}
}

const books = ref<Book[]>(loadBooks());

watch(
	books,
	(val) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(val));
	},
	{ deep: true },
);

export function useBooks() {
	function addBook(name: string, totalPages: number, startPage: number) {
		const book: Book = {
			id: crypto.randomUUID(),
			name,
			totalPages,
			startPage,
			progressEntries: [],
			createdAt: new Date().toISOString(),
		};
		if (startPage > 1) {
			book.progressEntries.push({
				date: new Date().toISOString().slice(0, 10),
				pagesCompleted: startPage,
			});
		}
		books.value.push(book);
		return book;
	}

	function addProgress(bookId: string, currentPage: number) {
		const book = books.value.find((b) => b.id === bookId);
		if (!book) return;
		const today = new Date().toISOString().slice(0, 10);
		const existing = book.progressEntries.find((e) => e.date === today);
		if (existing) {
			existing.pagesCompleted = currentPage;
		} else {
			book.progressEntries.push({ date: today, pagesCompleted: currentPage });
		}
	}

	function deleteBook(bookId: string) {
		books.value = books.value.filter((b) => b.id !== bookId);
	}

	function getBookProgress(book: Book) {
		const entries = book.progressEntries;
		const lastEntry = entries.length > 0 ? entries[entries.length - 1] : undefined;
		const currentPage = lastEntry ? lastEntry.pagesCompleted : book.startPage;
		const totalWork = book.totalPages - book.startPage;
		const doneWork = currentPage - book.startPage;
		const percent = totalWork > 0 ? Math.min(100, Math.round((doneWork / totalWork) * 100)) : 0;
		return { currentPage, percent, totalWork, doneWork };
	}

	function getDailyPages(book: Book) {
		const sorted = [...book.progressEntries].sort((a, b) => a.date.localeCompare(b.date));
		const labels: string[] = [];
		const data: number[] = [];
		for (let i = 0; i < sorted.length; i++) {
			const entry = sorted[i]!;
			const prev = i === 0 ? book.startPage : sorted[i - 1]!.pagesCompleted;
			const pagesThisDay = entry.pagesCompleted - prev;
			labels.push(entry.date);
			data.push(Math.max(0, pagesThisDay));
		}
		return { labels, data };
	}

	return { books, addBook, addProgress, deleteBook, getBookProgress, getDailyPages };
}
