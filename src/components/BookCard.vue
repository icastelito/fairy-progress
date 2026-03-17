<script setup lang="ts">
import { ref, computed } from "vue";
import type { Book } from "@/types";
import { useBooks } from "@/composables/useBooks";
import ProgressChart from "./ProgressChart.vue";

const props = defineProps<{ book: Book }>();
const { addProgress, deleteBook, getBookProgress, getDailyPages } = useBooks();

const showChart = ref(false);
const newPage = ref<number | undefined>();

const progress = computed(() => getBookProgress(props.book));
const dailyData = computed(() => getDailyPages(props.book));

const barGradient = computed(() => {
	const p = progress.value.percent;
	if (p < 25) return "linear-gradient(90deg, #818cf8, #a78bfa)";
	if (p < 50) return "linear-gradient(90deg, #a78bfa, #c084fc, #e879f9)";
	if (p < 75) return "linear-gradient(90deg, #c084fc, #e879f9, #f0abfc)";
	return "linear-gradient(90deg, #c084fc, #f0abfc, #fbbf24, #fcd34d)";
});

const barShadow = computed(() => {
	const p = progress.value.percent;
	if (p < 25) return "0 0 8px rgba(129, 140, 248, 0.4)";
	if (p < 50) return "0 0 12px rgba(192, 132, 252, 0.4)";
	if (p < 75) return "0 0 16px rgba(232, 121, 249, 0.45)";
	return "0 0 20px rgba(251, 191, 36, 0.4), 0 0 40px rgba(240, 171, 252, 0.2)";
});

const progressIcon = computed(() => {
	const p = progress.value.percent;
	if (p >= 100) return "fa-solid fa-crown";
	if (p >= 75) return "fa-solid fa-star";
	if (p >= 50) return "fa-solid fa-heart";
	if (p >= 25) return "fa-solid fa-seedling";
	return "fa-regular fa-moon";
});

const progressTier = computed(() => {
	const p = progress.value.percent;
	if (p >= 100) return "tier-crown";
	if (p >= 75) return "tier-star";
	if (p >= 50) return "tier-heart";
	if (p >= 25) return "tier-seedling";
	return "tier-moon";
});

function submitProgress() {
	if (!newPage.value || newPage.value < 1 || newPage.value > props.book.totalPages) return;
	addProgress(props.book.id, newPage.value);
	newPage.value = undefined;
}

function confirmDelete() {
	if (confirm(`Excluir "${props.book.name}"?`)) {
		deleteBook(props.book.id);
	}
}
</script>

<template>
	<div class="book-card" :class="{ 'book-complete': progress.percent >= 100 }">
		<div class="book-header">
			<div class="book-info">
				<h3><i class="fa-solid fa-book"></i> {{ book.name }}</h3>
				<span class="book-meta">
					<i class="fa-regular fa-file-lines"></i>
					{{ progress.currentPage }} / {{ book.totalPages }} páginas
					<template v-if="book.startPage > 1">
						<i class="fa-solid fa-arrow-right-from-bracket" style="margin-left: 0.3rem"></i> p.{{
							book.startPage
						}}
					</template>
				</span>
			</div>
			<div class="book-actions">
				<button
					class="btn btn-sm btn-ghost"
					@click="showChart = !showChart"
					:title="showChart ? 'Ocultar gráfico' : 'Ver gráfico'"
				>
					<i class="fa-solid fa-chart-column"></i>
				</button>
				<button class="btn btn-sm btn-ghost btn-danger" @click="confirmDelete" title="Excluir livro">
					<i class="fa-solid fa-trash-can"></i>
				</button>
			</div>
		</div>

		<div class="progress-bar-wrapper">
			<div class="progress-bar" :class="progressTier">
				<div
					class="progress-bar-fill"
					:style="{ width: progress.percent + '%', background: barGradient, boxShadow: barShadow }"
				>
					<span v-if="progress.percent >= 15" class="bar-sparkles">
						<i class="fa-solid fa-sparkle bar-sparkle s1"></i>
						<i class="fa-solid fa-sparkle bar-sparkle s2"></i>
						<i class="fa-solid fa-sparkle bar-sparkle s3"></i>
					</span>
				</div>
			</div>
			<span class="progress-badge" :class="progressTier">
				<i :class="progressIcon"></i>
				{{ progress.percent }}%
			</span>
		</div>

		<form class="update-form" @submit.prevent="submitProgress">
			<div class="input-wrapper">
				<i class="fa-solid fa-pen-nib input-icon"></i>
				<input
					v-model.number="newPage"
					type="number"
					:min="progress.currentPage"
					:max="book.totalPages"
					:placeholder="`Página atual (${progress.currentPage}–${book.totalPages})`"
				/>
			</div>
			<button type="submit" class="btn btn-accent"><i class="fa-solid fa-wand-sparkles"></i> Atualizar</button>
		</form>

		<Transition name="chart-fade">
			<div v-if="showChart && dailyData.labels.length > 0" class="chart-wrapper">
				<ProgressChart :labels="dailyData.labels" :data="dailyData.data" />
			</div>
			<div v-else-if="showChart" class="chart-empty">
				<i class="fa-regular fa-clock"></i> Nenhum progresso registrado ainda.
			</div>
		</Transition>
	</div>
</template>

<style scoped>
.book-card {
	background: var(--card-bg);
	border-radius: 16px;
	padding: 1.25rem;
	border: 1px solid var(--border);
	margin-bottom: 1rem;
	backdrop-filter: blur(10px);
	transition: all 0.4s ease;
	box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
}
.book-card:hover {
	border-color: rgba(192, 132, 252, 0.25);
	box-shadow: 0 4px 20px rgba(192, 132, 252, 0.1);
}
.book-complete {
	border-color: rgba(251, 191, 36, 0.3) !important;
	box-shadow:
		0 0 25px rgba(251, 191, 36, 0.08),
		0 4px 20px rgba(192, 132, 252, 0.1) !important;
}

.book-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	margin-bottom: 0.85rem;
}
.book-info h3 {
	margin: 0;
	font-size: 1.05rem;
	font-weight: 700;
}
.book-info h3 i {
	margin-right: 0.4rem;
	color: var(--accent);
	font-size: 0.9rem;
}
.book-meta {
	font-size: 0.78rem;
	color: var(--text-muted);
	display: flex;
	align-items: center;
	gap: 0.3rem;
	margin-top: 0.2rem;
}
.book-meta i {
	font-size: 0.7rem;
}
.book-actions {
	display: flex;
	gap: 0.3rem;
}
.book-actions .btn i {
	font-size: 0.75rem;
}

/* ✦ Progress bar */
.progress-bar-wrapper {
	display: flex;
	align-items: center;
	gap: 0.7rem;
	margin-bottom: 0.85rem;
}
.progress-bar {
	flex: 1;
	height: 14px;
	background: var(--bar-bg);
	border-radius: 7px;
	overflow: hidden;
	position: relative;
}
.progress-bar.tier-heart,
.progress-bar.tier-star,
.progress-bar.tier-crown {
	height: 16px;
	border-radius: 8px;
}
.progress-bar-fill {
	height: 100%;
	border-radius: inherit;
	transition:
		width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1),
		background 0.5s ease,
		box-shadow 0.5s ease;
	position: relative;
	overflow: hidden;
}
.progress-bar-fill::before {
	content: "";
	position: absolute;
	inset: 0;
	background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.12) 50%, transparent 100%);
	animation: bar-shimmer 2.5s ease-in-out infinite;
}
@keyframes bar-shimmer {
	0% {
		transform: translateX(-100%);
	}
	100% {
		transform: translateX(100%);
	}
}

.bar-sparkles {
	position: absolute;
	right: 4px;
	top: 50%;
	transform: translateY(-50%);
	display: flex;
	gap: 2px;
}
.bar-sparkle {
	font-size: 0.4rem;
	color: rgba(255, 255, 255, 0.7);
	animation: twinkle 1.5s ease-in-out infinite;
}
.bar-sparkle.s2 {
	animation-delay: 0.3s;
}
.bar-sparkle.s3 {
	animation-delay: 0.6s;
}
@keyframes twinkle {
	0%,
	100% {
		opacity: 0.3;
		transform: scale(0.8);
	}
	50% {
		opacity: 1;
		transform: scale(1.3);
	}
}

.progress-badge {
	font-size: 0.82rem;
	font-weight: 700;
	min-width: 4rem;
	text-align: right;
	display: flex;
	align-items: center;
	gap: 0.3rem;
	justify-content: flex-end;
}
.progress-badge i {
	font-size: 0.7rem;
}
.progress-badge.tier-moon {
	color: #94a3b8;
}
.progress-badge.tier-moon i {
	color: #94a3b8;
}
.progress-badge.tier-seedling {
	color: var(--mint);
}
.progress-badge.tier-seedling i {
	color: var(--mint);
}
.progress-badge.tier-heart {
	color: var(--pink);
}
.progress-badge.tier-heart i {
	color: var(--pink);
	animation: heart-beat 1.2s ease-in-out infinite;
}
@keyframes heart-beat {
	0%,
	100% {
		transform: scale(1);
	}
	50% {
		transform: scale(1.25);
	}
}
.progress-badge.tier-star {
	color: var(--gold);
}
.progress-badge.tier-star i {
	color: var(--gold);
	animation: star-spin 3s linear infinite;
}
@keyframes star-spin {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
.progress-badge.tier-crown {
	color: var(--gold);
	text-shadow: 0 0 8px rgba(251, 191, 36, 0.4);
}
.progress-badge.tier-crown i {
	color: var(--gold);
	filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.5));
	animation: crown-glow 2s ease-in-out infinite;
}
@keyframes crown-glow {
	0%,
	100% {
		transform: scale(1);
		filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.5));
	}
	50% {
		transform: scale(1.15);
		filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.7));
	}
}

/* ✦ Update form */
.update-form {
	display: flex;
	gap: 0.5rem;
}
.input-wrapper {
	flex: 1;
	position: relative;
}
.input-icon {
	position: absolute;
	left: 0.7rem;
	top: 50%;
	transform: translateY(-50%);
	font-size: 0.75rem;
	color: var(--text-muted);
	pointer-events: none;
}
.update-form input {
	width: 100%;
	padding: 0.65rem 0.7rem 0.65rem 2.5rem;
	border: 1px solid var(--border);
	border-radius: 10px;
	font-size: 0.88rem;
	font-family: inherit;
	background: var(--input-bg);
	color: var(--text);
	outline: none;
	transition: all 0.3s ease;
}
.update-form input:focus {
	border-color: var(--accent);
	box-shadow: 0 0 0 3px var(--accent-glow);
}
.update-form input::placeholder {
	color: rgba(160, 140, 192, 0.4);
}

/* ✦ Chart */
.chart-wrapper {
	margin-top: 1rem;
}
.chart-empty {
	margin-top: 0.75rem;
	font-size: 0.85rem;
	color: var(--text-muted);
	text-align: center;
	padding: 1rem 0;
}
.chart-empty i {
	margin-right: 0.3rem;
}
.chart-fade-enter-active {
	animation: chart-appear 0.35s ease-out;
}
.chart-fade-leave-active {
	animation: chart-appear 0.25s ease-in reverse;
}
@keyframes chart-appear {
	from {
		opacity: 0;
		transform: translateY(8px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}
</style>
