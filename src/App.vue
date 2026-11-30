
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import MapView from './components/MapView.vue'

interface UserLocation {
	id: string
	latitude: number
	longitude: number
	updatedAt: string
}

const mapView = ref<InstanceType<typeof MapView> | null>(null)
const userId = localStorage.getItem('userId') ?? crypto.randomUUID()

localStorage.setItem('userId', userId)

const sharingLocation = ref(false)
const locationStatus = ref('Location sharing is stopped.')

const latitude = ref<number | null>(null)
const longitude = ref<number | null>(null)
const accuracy = ref<number | null>(null)

let watchId: number | undefined
let locationPollingInterval: number | undefined

async function fetchLocations(): Promise<void> {
	try {
		const response = await fetch(
			'http://localhost:3001/api/locations',
		)

		if (!response.ok) {
			throw new Error('Failed to fetch locations')
		}

		const locations = await response.json() as UserLocation[]
    console.log('Locations received from backend:', locations)
    console.log('Number of users:', locations.length)
    console.log('Users on map:', locations)

		mapView.value?.setLocations(locations)
	} catch (error) {
		console.error('Error fetching locations:', error)
	}
}

async function sendLocation(
	latitude: number,
	longitude: number,
): Promise<void> {
	try {
		const response = await fetch(
			'http://localhost:3001/api/locations',
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					id: userId,
					latitude,
					longitude,
				}),
			},
		)

		if (!response.ok) {
			throw new Error('Failed to send location')
		}

		console.log('Location sent to backend')

		await fetchLocations()
	} catch (error) {
		console.error('Error sending location:', error)
	}
}

function startLocationSharing(): void {
	if (!navigator.geolocation) {
		locationStatus.value =
			'Geolocation is not supported by this browser.'
		return
	}

	if (sharingLocation.value) {
		return
	}

	sharingLocation.value = true
	locationStatus.value = 'Waiting for location permission...'

	watchId = navigator.geolocation.watchPosition(
		(position: GeolocationPosition) => {
			const currentLatitude = position.coords.latitude
			const currentLongitude = position.coords.longitude

			void sendLocation(
				currentLatitude,
				currentLongitude,
			)

			latitude.value = currentLatitude
			longitude.value = currentLongitude
			accuracy.value = position.coords.accuracy

			locationStatus.value = 'Your location is being shared.'
		},
		(error: GeolocationPositionError) => {
			locationStatus.value = error.message
			stopLocationSharing()
		},
		{
			enableHighAccuracy: true,
			maximumAge: 5000,
			timeout: 10000,
		},
	)
}

function stopLocationSharing(): void {
	if (watchId !== undefined) {
		navigator.geolocation.clearWatch(watchId)
		watchId = undefined
	}

	sharingLocation.value = false
	locationStatus.value = 'Location sharing is stopped.'
}

onMounted(() => {
	void fetchLocations()

	locationPollingInterval = window.setInterval(() => {
		void fetchLocations()
	}, 3000)
})

onBeforeUnmount(() => {
	stopLocationSharing()

	if (locationPollingInterval !== undefined) {
		window.clearInterval(locationPollingInterval)
	}
})
</script>

<template>
	<div class="app">
		<header class="app-header">
			<h1>Live Location Map</h1>
			<p>Share your location and see others on the map.</p>
		</header>

		<main class="app-main">
			<section class="map-section" aria-labelledby="map-heading">
				<h2 id="map-heading">Map</h2>

				<div class="location-controls">
					<button
						v-if="!sharingLocation"
						type="button"
						@click="startLocationSharing"
					>
						Share my location
					</button>

					<button
						v-else
						type="button"
						@click="stopLocationSharing"
					>
						Stop sharing
					</button>

					<p role="status" aria-live="polite">
						{{ locationStatus }}
					</p>
				</div>

				<div
					v-if="latitude !== null && longitude !== null"
					class="location-info"
				>
					<h3>Your current location</h3>

					<p>Latitude: {{ latitude.toFixed(6) }}</p>
					<p>Longitude: {{ longitude.toFixed(6) }}</p>

					<p v-if="accuracy !== null">
						Accuracy: approximately
						{{ Math.round(accuracy) }} metres
					</p>
				</div>

				<MapView ref="mapView" />
			</section>
		</main>
	</div>
</template>
