
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'

import Map from 'ol/Map.js'
import View from 'ol/View.js'
import TileLayer from 'ol/layer/Tile.js'
import VectorLayer from 'ol/layer/Vector.js'
import VectorSource from 'ol/source/Vector.js'
import Feature from 'ol/Feature.js'
import Point from 'ol/geom/Point.js'
import OSM from 'ol/source/OSM.js'

import { fromLonLat } from 'ol/proj.js'
import { Circle, Fill, Stroke, Style } from 'ol/style.js'

interface UserLocation {
	id: string
	latitude: number
	longitude: number
	updatedAt: string
}

const mapElement = ref<HTMLDivElement | null>(null)

let map: Map | undefined
const locationSource = new VectorSource()

// Style used for all user markers.
const markerStyle = new Style({
	image: new Circle({
		radius: 8,
		fill: new Fill({
			color: '#2563eb',
		}),
		stroke: new Stroke({
			color: '#ffffff',
			width: 2,
		}),
	}),
})

// Create the map when the component loads.
onMounted(() => {
	if (!mapElement.value) {
		return
	}

	const locationLayer = new VectorLayer({
		source: locationSource,
		style: markerStyle,
	})

	map = new Map({
		target: mapElement.value,
		layers: [
			new TileLayer({
				source: new OSM(),
			}),
			locationLayer,
		],
		view: new View({
			center: fromLonLat([10.14, 54.32]),
			zoom: 13,
		}),
	})
})

// Add users to the map or update their positions.
function setLocations(locations: UserLocation[]): void {
	for (const location of locations) {
		const coordinates = fromLonLat([
			location.longitude,
			location.latitude,
		])

		const existingFeature = locationSource
			.getFeatures()
			.find((feature) => feature.getId() === location.id)

		if (existingFeature) {
			const geometry = existingFeature.getGeometry()

			if (geometry instanceof Point) {
				geometry.setCoordinates(coordinates)
			}
		} else {
			const marker = new Feature({
				geometry: new Point(coordinates),
			})

			marker.setId(location.id)
			locationSource.addFeature(marker)
		}
	}

	// Center the map on your location.
	const currentUser = locations.find(
		(location) => location.id === 'user-1',
	)

	if (currentUser && map) {
		map.getView().setCenter(
			fromLonLat([
				currentUser.longitude,
				currentUser.latitude,
			]),
		)
		map.getView().setZoom(16)
	}
}

// Make this function available to App.vue.
defineExpose({
	setLocations,
})

// Clean up the map when leaving the component.
onBeforeUnmount(() => {
	map?.setTarget(undefined)
})
</script>

<template>
	<div
		ref="mapElement"
		class="map"
		tabindex="0"
		role="region"
		aria-label="Interactive map showing shared user locations"
	></div>
</template>

<style scoped>
.map {
	width: 100%;
	height: 65vh;
	min-height: 400px;
	border: 1px solid #cbd5e1;
	border-radius: 0.75rem;
}
</style>
