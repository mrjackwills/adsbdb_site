/* eslint-disable unicorn/no-this-outside-of-class */
import { defineStore } from 'pinia'
import { apiRequests } from '@/services/fetch'
import { type ApiResponse, ModuleName, type StatsResponse } from '@/types'

export const onlineModule = defineStore(ModuleName.Online, {
	state: () => ({
		api_version: '',
		online_time: 0,
		status_height: 0,
		stats: undefined as undefined | ApiResponse<StatsResponse>,
		online_interval: null as null | number,
	}),

	actions: {

		async get_time_version () {
			const response = await apiRequests.online_get()
			this.api_version = response.response.api_version
			this.online_time = response.response.uptime
			if (this.online_interval !== null) {
				clearInterval(this.online_interval)
			}
			this.online_interval = window.setInterval(() => {
				this.online_time++
				if (this.online_time % 60 === 0) {
					this.get_stats().catch(() => {})
				}
			}, 1000)
		},

		async get_stats () {
			this.stats = await apiRequests.stats_get()
		},

		clear_online_interval () {
			if (this.online_interval !== null) {
				clearInterval(this.online_interval)
				this.online_interval = null
			}
		},
	},
})
