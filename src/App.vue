<template>
	<v-app>
		<router-view />
	</v-app>
</template>

<script lang="ts" setup>
import { useHead } from '@vueuse/head'
import { useRegisterSW } from 'virtual:pwa-register/vue'
import { snackSuccess } from '@/services/snack'

const service_interval = ref<ReturnType<typeof setInterval> | null>(null)

const { updateServiceWorker } = useRegisterSW({
	onNeedRefresh () {
		appUpdate()
	},
	onRegisteredSW (_swUrl, registration) {
		if (!registration) {
			return
		}
		service_interval.value = setInterval(() => {
			registration.update()
		}, 1000 * 60 * 60)
	},
})

function clear_service_interval () {
	if (service_interval.value !== null) {
		clearInterval(service_interval.value)
		service_interval.value = null
	}
}

const randomStore = randomModule()
const onlineStore = onlineModule()

function make_init_requests () {
	Promise.all([
		onlineStore.get_stats(),
		onlineStore.get_time_version(),
		randomStore.get_new_aircraft(),
		randomStore.get_new_airline(),
		randomStore.get_new_callsign(),
	]).catch(() => {})
}

function handle_before_install_prompt (event: Event) {
	event.preventDefault()
}

onMounted(() => {
	window.addEventListener('beforeinstallprompt', handle_before_install_prompt)
	make_init_requests()
})

onUnmounted(() => {
	window.removeEventListener('beforeinstallprompt', handle_before_install_prompt)
	clear_service_interval()
})

useHead({
	title: () => 'adsbdb.com',

	meta: [
		{
			name: `description`,
			content: `adsbdb.com - Public api for aircraft, airlines, & flightroutes`,
		},
	],
	link: [
		{
			rel: 'canonical',
			href: `https://www.adsbdb.com`,
		},
	],
})

function appUpdate (): void {
	snackSuccess({
		message: 'updating website',
		loading: true,
		timeout: 4500,
	})
	window.setTimeout(() => updateServiceWorker(), 5000)
}
</script>
