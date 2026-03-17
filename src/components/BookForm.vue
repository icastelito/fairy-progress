<script setup lang="ts">
import { ref } from "vue";
import { useBooks } from "@/composables/useBooks";

const { addBook } = useBooks();

const name = ref("");
const totalPages = ref<number | undefined>();
const startPage = ref(1);

const emit = defineEmits<{ added: [] }>();

function submit() {
	if (!name.value.trim() || !totalPages.value || totalPages.value < 1) return;
	if (startPage.value < 1) startPage.value = 1;
	if (startPage.value >= totalPages.value) return;
	addBook(name.value.trim(), totalPages.value, startPage.value);
	name.value = "";
	totalPages.value = undefined;
	startPage.value = 1;
	emit("added");
}
</script>

<template>
	<form class="book-form" @submit.prevent="submit">
		<h2><i class="fa-solid fa-book-medical form-title-icon"></i> Cadastrar Livro</h2>
		<div class="form-group">
			<label><i class="fa-solid fa-signature"></i> Nome do livro</label>
			<input v-model="name" type="text" placeholder="Ex: O Senhor dos Anéis" required />
		</div>
		<div class="form-row">
			<div class="form-group">
				<label><i class="fa-solid fa-file-lines"></i> Total de páginas</label>
				<input v-model.number="totalPages" type="number" min="1" placeholder="550" required />
			</div>
			<div class="form-group">
				<label><i class="fa-solid fa-bookmark"></i> Começar da página</label>
				<input v-model.number="startPage" type="number" min="1" placeholder="1" />
			</div>
		</div>
		<button type="submit" class="btn btn-primary btn-sparkle">
			<i class="fa-solid fa-wand-magic-sparkles"></i> Cadastrar
		</button>
	</form>
</template>

<style scoped>
.book-form {
	background: var(--card-bg);
	border-radius: 16px;
	padding: 1.5rem;
	margin-bottom: 1.5rem;
	border: 1px solid var(--border);
	backdrop-filter: blur(10px);
	box-shadow: 0 4px 20px rgba(192, 132, 252, 0.08);
}
.book-form h2 {
	margin: 0 0 1.2rem;
	font-size: 1.15rem;
	font-weight: 700;
	color: var(--pink);
}
.form-title-icon {
	margin-right: 0.4rem;
}
.form-group {
	display: flex;
	flex-direction: column;
	gap: 0.35rem;
	margin-bottom: 0.9rem;
}
.form-group label {
	font-size: 0.82rem;
	color: var(--text-muted);
	font-weight: 600;
}
.form-group label i {
	margin-right: 0.3rem;
	font-size: 0.75rem;
	color: var(--accent);
}
.form-group input {
	padding: 0.7rem 0.9rem;
	border: 1px solid var(--border);
	border-radius: 10px;
	font-size: 0.95rem;
	font-family: inherit;
	background: var(--input-bg);
	color: var(--text);
	outline: none;
	transition: all 0.3s ease;
}
.form-group input:focus {
	border-color: var(--accent);
	box-shadow: 0 0 0 3px var(--accent-glow);
}
.form-group input::placeholder {
	color: rgba(160, 140, 192, 0.4);
}
.form-row {
	display: flex;
	gap: 1rem;
}
.form-row .form-group {
	flex: 1;
}
</style>
