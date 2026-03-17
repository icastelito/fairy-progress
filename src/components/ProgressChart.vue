<script setup lang="ts">
import { computed } from "vue";
import { Line } from "vue-chartjs";
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Title,
	Tooltip,
	Filler,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

const props = defineProps<{
	labels: string[];
	data: number[];
}>();

const chartData = computed(() => ({
	labels: props.labels.map((d) => {
		const [, m, day] = d.split("-");
		return `${day}/${m}`;
	}),
	datasets: [
		{
			label: "Páginas no dia",
			data: props.data,
			fill: true,
			backgroundColor: (ctx: any) => {
				const chart = ctx.chart;
				const { ctx: canvasCtx, chartArea } = chart;
				if (!chartArea) return "rgba(192, 132, 252, 0.15)";
				const gradient = canvasCtx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
				gradient.addColorStop(0, "rgba(240, 171, 252, 0.35)");
				gradient.addColorStop(0.5, "rgba(192, 132, 252, 0.15)");
				gradient.addColorStop(1, "rgba(129, 140, 248, 0.02)");
				return gradient;
			},
			borderColor: (ctx: any) => {
				const chart = ctx.chart;
				const { ctx: canvasCtx, chartArea } = chart;
				if (!chartArea) return "#c084fc";
				const gradient = canvasCtx.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
				gradient.addColorStop(0, "#818cf8");
				gradient.addColorStop(0.5, "#c084fc");
				gradient.addColorStop(1, "#f0abfc");
				return gradient;
			},
			borderWidth: 2.5,
			tension: 0.45,
			pointBackgroundColor: "#f0abfc",
			pointBorderColor: "#c084fc",
			pointBorderWidth: 2,
			pointRadius: 5,
			pointHoverRadius: 8,
			pointHoverBackgroundColor: "#fbbf24",
			pointHoverBorderColor: "#fff",
			pointHoverBorderWidth: 2,
		},
	],
}));

const chartOptions = {
	responsive: true,
	maintainAspectRatio: false,
	animation: {
		duration: 800,
		easing: "easeInOutQuart" as const,
	},
	plugins: {
		title: { display: false },
		tooltip: {
			backgroundColor: "rgba(20, 12, 40, 0.92)",
			borderColor: "rgba(192, 132, 252, 0.4)",
			borderWidth: 1,
			titleColor: "#f0abfc",
			bodyColor: "#ede6f5",
			cornerRadius: 10,
			padding: 10,
			callbacks: {
				label: (ctx: any) => `  ✦ ${ctx.parsed.y} páginas`,
			},
		},
	},
	scales: {
		y: {
			beginAtZero: true,
			ticks: { precision: 0, color: "#a08cc0", font: { family: "Quicksand, sans-serif", size: 11 } },
			grid: { color: "rgba(192, 132, 252, 0.07)" },
			border: { color: "transparent" },
		},
		x: {
			ticks: { color: "#a08cc0", font: { family: "Quicksand, sans-serif", size: 11 } },
			grid: { color: "rgba(192, 132, 252, 0.04)" },
			border: { color: "transparent" },
		},
	},
};
</script>

<template>
	<div class="chart-wrapper-outer">
		<div class="chart-label"><i class="fa-solid fa-chart-line"></i> Progresso diário</div>
		<div class="chart-container">
			<Line :data="chartData" :options="chartOptions" />
		</div>
		<div class="chart-deco">
			<span class="deco-dot" v-for="n in 5" :key="n"></span>
		</div>
	</div>
</template>

<style scoped>
.chart-wrapper-outer {
	background: rgba(20, 12, 40, 0.5);
	border: 1px solid rgba(192, 132, 252, 0.12);
	border-radius: 14px;
	padding: 1rem 1rem 0.75rem;
	backdrop-filter: blur(8px);
}
.chart-label {
	font-size: 0.78rem;
	font-weight: 600;
	color: var(--text-muted);
	margin-bottom: 0.6rem;
	letter-spacing: 0.03em;
}
.chart-label i {
	color: var(--accent);
	margin-right: 0.35rem;
}
.chart-container {
	height: 180px;
}
.chart-deco {
	display: flex;
	justify-content: center;
	gap: 0.4rem;
	margin-top: 0.65rem;
}
.deco-dot {
	width: 5px;
	height: 5px;
	border-radius: 50%;
	background: var(--accent);
	opacity: 0.3;
	animation: dot-pulse 2s ease-in-out infinite;
}
.deco-dot:nth-child(2) {
	animation-delay: 0.2s;
	background: var(--pink);
}
.deco-dot:nth-child(3) {
	animation-delay: 0.4s;
	opacity: 0.5;
}
.deco-dot:nth-child(4) {
	animation-delay: 0.6s;
	background: var(--pink);
}
.deco-dot:nth-child(5) {
	animation-delay: 0.8s;
}
@keyframes dot-pulse {
	0%,
	100% {
		transform: scale(1);
		opacity: 0.3;
	}
	50% {
		transform: scale(1.6);
		opacity: 0.8;
	}
}
</style>
