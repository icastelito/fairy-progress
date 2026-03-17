<script setup lang="ts">
import { ref } from "vue";
import { useBooks } from "@/composables/useBooks";
import BookForm from "@/components/BookForm.vue";
import BookCard from "@/components/BookCard.vue";

const { books } = useBooks();
const showForm = ref(false);
const fileInput = ref<HTMLInputElement>();

const sparkles = Array.from({ length: 20 }, () => ({
	left: Math.random() * 100 + "%",
	delay: Math.random() * 6 + "s",
	duration: 3 + Math.random() * 4 + "s",
}));

function exportData() {
	const data = {
		exported: new Date().toISOString(),
		books: books.value,
	};
	const json = JSON.stringify(data, null, 2);
	const blob = new Blob([json], { type: "application/json" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `fairy-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}

function triggerImport() {
	fileInput.value?.click();
}

function handleFileSelect(event: Event) {
	const file = (event.target as HTMLInputElement).files?.[0];
	if (!file) return;
	const reader = new FileReader();
	reader.onload = (e) => {
		try {
			const content = e.target?.result as string;
			const data = JSON.parse(content);
			if (data.books && Array.isArray(data.books)) {
				localStorage.setItem("fairy-progress-books", JSON.stringify(data.books));
				location.reload();
			} else {
				alert('Formato inválido. O arquivo deve conter um array "books".');
			}
		} catch {
			alert("Erro ao ler o arquivo. Verifique se é um JSON válido.");
		}
	};
	reader.readAsText(file);
}
</script>

<template>
	<div class="fairy-dust" aria-hidden="true">
		<span
			v-for="(s, i) in sparkles"
			:key="i"
			class="sparkle"
			:style="{ left: s.left, animationDelay: s.delay, animationDuration: s.duration }"
		></span>
	</div>
	<div class="app">
		<header class="app-header">
			<div class="fairy-icon-wrapper">
				<i class="fa-solid fa-wand-magic-sparkles fairy-wand"></i>
			</div>
			<h1>Fairy Progress</h1>
			<p class="subtitle"><i class="fa-solid fa-book-open"></i> Acompanhe sua tradução e revisão de livros</p>
			<div class="backup-controls">
				<button class="btn btn-sm btn-ghost" @click="exportData" title="Fazer backup dos livros">
					<i class="fa-solid fa-download"></i> Exportar
				</button>
				<button class="btn btn-sm btn-ghost" @click="triggerImport" title="Restaurar backup">
					<i class="fa-solid fa-upload"></i> Importar
				</button>
				<input ref="fileInput" type="file" accept=".json" style="display: none" @change="handleFileSelect" />
			</div>
		</header>

		<main class="app-main">
			<button v-if="!showForm" class="btn btn-primary btn-block btn-sparkle" @click="showForm = true">
				<i class="fa-solid fa-plus"></i> Novo Livro
			</button>

			<Transition name="fairy-slide">
				<BookForm v-if="showForm" @added="showForm = false" />
			</Transition>

			<div v-if="books.length === 0 && !showForm" class="empty-state">
				<i class="fa-solid fa-feather empty-icon"></i>
				<p>Nenhum livro cadastrado ainda...</p>
				<p class="hint">Toque a varinha e adicione seu primeiro livro!</p>
			</div>

			<TransitionGroup name="fairy-list" tag="div">
				<BookCard v-for="book in books" :key="book.id" :book="book" />
			</TransitionGroup>
		</main>
	</div>
</template>

<style>
@import url("https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&display=swap");

:root {
	--bg: #0d0a1a;
	--card-bg: rgba(30, 20, 50, 0.85);
	--border: rgba(180, 130, 255, 0.15);
	--text: #ede6f5;
	--text-muted: #a08cc0;
	--accent: #c084fc;
	--accent-hover: #a855f7;
	--accent-glow: rgba(192, 132, 252, 0.3);
	--input-bg: rgba(20, 14, 40, 0.8);
	--bar-bg: rgba(60, 40, 100, 0.35);
	--danger: #f87171;
	--pink: #f0abfc;
	--gold: #fbbf24;
	--mint: #6ee7b7;
	--fairy-gradient: linear-gradient(135deg, #c084fc, #f0abfc, #818cf8);
}

* {
	box-sizing: border-box;
	margin: 0;
	padding: 0;
}

body {
	font-family: "Quicksand", "Segoe UI", system-ui, sans-serif;
	background: var(--bg);
	background-image:
		radial-gradient(ellipse at 20% 50%, rgba(120, 80, 200, 0.08) 0%, transparent 50%),
		radial-gradient(ellipse at 80% 20%, rgba(200, 100, 255, 0.06) 0%, transparent 50%),
		radial-gradient(ellipse at 50% 80%, rgba(100, 140, 255, 0.05) 0%, transparent 50%);
	color: var(--text);
	min-height: 100vh;
	overflow-x: hidden;
}

.fairy-dust {
	position: fixed;
	inset: 0;
	pointer-events: none;
	z-index: 0;
	overflow: hidden;
}
.sparkle {
	position: absolute;
	width: 3px;
	height: 3px;
	background: var(--pink);
	border-radius: 50%;
	top: -5px;
	opacity: 0;
	box-shadow: 0 0 6px 2px rgba(240, 171, 252, 0.4);
	animation: sparkle-fall linear infinite;
}
@keyframes sparkle-fall {
	0% {
		transform: translateY(0) rotate(0deg);
		opacity: 0;
	}
	10% {
		opacity: 0.8;
	}
	90% {
		opacity: 0.3;
	}
	100% {
		transform: translateY(100vh) rotate(720deg);
		opacity: 0;
	}
}

.app {
	position: relative;
	z-index: 1;
	max-width: 540px;
	margin: 0 auto;
	padding: 2rem 1rem 3rem;
}

.app-header {
	text-align: center;
	margin-bottom: 2rem;
}
.fairy-icon-wrapper {
	margin-bottom: 0.5rem;
}
.fairy-wand {
	font-size: 2rem;
	background: var(--fairy-gradient);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	background-clip: text;
	filter: drop-shadow(0 0 8px rgba(192, 132, 252, 0.5));
	animation: wand-float 3s ease-in-out infinite;
}
@keyframes wand-float {
	0%,
	100% {
		transform: translateY(0) rotate(-5deg);
	}
	50% {
		transform: translateY(-6px) rotate(5deg);
	}
}
.app-header h1 {
	font-size: 1.8rem;
	font-weight: 700;
	background: var(--fairy-gradient);
	-webkit-background-clip: text;
	-webkit-text-fill-color: transparent;
	background-clip: text;
	letter-spacing: 0.02em;
}
.subtitle {
	font-size: 0.85rem;
	color: var(--text-muted);
	margin-top: 0.25rem;
}
.subtitle i {
	margin-right: 0.3rem;
	color: var(--pink);
}

.btn {
	cursor: pointer;
	border: none;
	border-radius: 12px;
	font-size: 0.9rem;
	font-weight: 600;
	font-family: inherit;
	padding: 0.65rem 1.3rem;
	transition: all 0.3s ease;
	position: relative;
	overflow: hidden;
}
.btn:active {
	transform: scale(0.97);
}
.btn-primary {
	background: linear-gradient(135deg, var(--accent), #818cf8);
	color: #fff;
	box-shadow: 0 4px 15px rgba(192, 132, 252, 0.25);
}
.btn-primary:hover {
	box-shadow: 0 6px 25px rgba(192, 132, 252, 0.4);
	transform: translateY(-1px);
}
.btn-sparkle::after {
	content: "";
	position: absolute;
	inset: 0;
	background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15), transparent);
	transform: translateX(-100%);
	animation: shimmer 3s ease-in-out infinite;
}
@keyframes shimmer {
	0%,
	100% {
		transform: translateX(-100%);
	}
	50% {
		transform: translateX(100%);
	}
}
.btn-accent {
	background: linear-gradient(135deg, var(--accent), var(--pink));
	color: #fff;
	box-shadow: 0 2px 10px rgba(192, 132, 252, 0.2);
}
.btn-accent:hover {
	box-shadow: 0 4px 18px rgba(192, 132, 252, 0.35);
	transform: translateY(-1px);
}
.btn-block {
	display: block;
	width: 100%;
	margin-bottom: 1rem;
}
.btn-sm {
	padding: 0.35rem 0.6rem;
	font-size: 0.8rem;
	border-radius: 8px;
}
.btn-ghost {
	background: rgba(192, 132, 252, 0.08);
	border: 1px solid var(--border);
	color: var(--text-muted);
}
.btn-ghost:hover {
	background: rgba(192, 132, 252, 0.15);
	border-color: var(--accent);
	color: var(--accent);
}
.btn-danger:hover {
	border-color: var(--danger);
	color: var(--danger);
	background: rgba(248, 113, 113, 0.1);
}

.empty-state {
	text-align: center;
	padding: 3rem 1rem;
	color: var(--text-muted);
}
.empty-icon {
	font-size: 2.5rem;
	color: var(--pink);
	opacity: 0.5;
	margin-bottom: 1rem;
	display: block;
	animation: feather-sway 4s ease-in-out infinite;
}
@keyframes feather-sway {
	0%,
	100% {
		transform: rotate(-3deg) translateY(0);
	}
	50% {
		transform: rotate(3deg) translateY(-5px);
	}
}
.empty-state .hint {
	font-size: 0.85rem;
	margin-top: 0.5rem;
	font-style: italic;
}

.backup-controls {
	display: flex;
	gap: 0.4rem;
	justify-content: center;
	margin-top: 1rem;
}
.backup-controls .btn {
	position: relative;
	overflow: hidden;
}
.backup-controls .btn-ghost::before {
	content: "";
	position: absolute;
	inset: 0;
	background: linear-gradient(45deg, transparent 30%, rgba(255, 255, 255, 0.1) 50%, transparent 70%);
	transform: translateX(-100%);
	border-radius: inherit;
}
.backup-controls .btn-ghost:hover::before {
	animation: backup-shine 0.5s ease-in-out;
}
@keyframes backup-shine {
	to {
		transform: translateX(100%);
	}
}

.fairy-slide-enter-active {
	animation: fairy-appear 0.4s ease-out;
}
.fairy-slide-leave-active {
	animation: fairy-appear 0.3s ease-in reverse;
}
@keyframes fairy-appear {
	from {
		opacity: 0;
		transform: translateY(-10px) scale(0.97);
	}
	to {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
}
.fairy-list-enter-active {
	animation: fairy-card-in 0.5s ease-out;
}
.fairy-list-leave-active {
	animation: fairy-card-in 0.35s ease-in reverse;
}
.fairy-list-move {
	transition: transform 0.4s ease;
}
@keyframes fairy-card-in {
	from {
		opacity: 0;
		transform: translateY(15px) scale(0.95);
	}
	to {
		opacity: 1;
		transform: translateY(0) scale(1);
	}
}
</style>
