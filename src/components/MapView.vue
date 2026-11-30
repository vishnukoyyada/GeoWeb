
<script setup lang="ts">

import Feature from 'ol/Feature.js'
import GeoJSON from 'ol/format/GeoJSON.js'
import Point from 'ol/geom/Point.js'
import TileLayer from 'ol/layer/Tile.js'
import VectorLayer from 'ol/layer/Vector.js'
import Map from 'ol/Map.js'
import { fromLonLat } from 'ol/proj.js'
import OSM from 'ol/source/OSM.js'
import TileWMS from 'ol/source/TileWMS.js'
import VectorSource from 'ol/source/Vector.js'
import { Circle, Fill, Stroke, Style } from 'ol/style.js'
import View from 'ol/View.js'
import { onMounted, onBeforeUnmount, ref } from 'vue'

interface UserLocation {
	id: string
	latitude: number
	longitude: number
	updatedAt: string
}

const mapElement = ref<HTMLDivElement | null>(null)

let map: Map | undefined
const locationSource = new VectorSource()


const wfsSource = new VectorSource({
	url: 'https://www.wfs.nrw.de/geobasis/wfs_nw_dvg?SERVICE=WFS&VERSION=1.1.0&REQUEST=GetFeature&TYPENAME=dvg:nw_dvg1_krs&SRSNAME=EPSG:3857&OUTPUTFORMAT=application/json',
	format: new GeoJSON(),
})

const wfsLayer = new VectorLayer({
	source: wfsSource,
	style: new Style({
		stroke: new Stroke({
			color: '#f97316',
			width: 2,
		}),
		fill: new Fill({
			color: 'rgba(249, 115, 22, 0.08)',
		}),
	}),
})

const nasaWmsLayer = new TileLayer({
	source: new TileWMS({
		url: 'https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi',
		params: {
			LAYERS: 'BlueMarble_ShadedRelief',
			VERSION: '1.3.0',
			FORMAT: 'image/png',
			TRANSPARENT: true,
		},
	}),
	opacity: 0.35,
})

const colors = [
	'#2563eb',
	'#16a34a',
	'#dc2626',
	'#9333ea',
	'#ea580c',
	'#0891b2',
]

// Create a marker with a small visual offset.
function getMarkerStyle(
	color: string,
	offset: number[],
): Style {
	return new Style({
		image: new Circle({
			radius: 9,
			fill: new Fill({
				color,
			}),
			stroke: new Stroke({
				color: '#ffffff',
				width: 2,
			}),
			displacement: offset,
		}),
	})
}

// Create the map.
onMounted(() => {
	if (!mapElement.value) {
		return
	}

	const locationLayer = new VectorLayer({
		source: locationSource,
	})

	map = new Map({
		target: mapElement.value,
		layers: [
			new TileLayer({
				source: new OSM(),
			}),
			nasaWmsLayer,
			wfsLayer,
			locationLayer,
            
		],
		view: new View({
			center: fromLonLat([10.14, 54.32]),
			zoom: 13,
		}),
	})
})

// Find users who are close to each other.
function setLocations(locations: UserLocation[]): void {
	// Remove markers for users who are no longer active.
	const activeUserIds = locations.map((location) => location.id)

	for (const marker of locationSource.getFeatures()) {
		const userId = marker.getId()

		if (
			typeof userId === 'string'
			&& !activeUserIds.includes(userId)
		) {
			locationSource.removeFeature(marker)
		}
	}

	// Group users who are close to each other.
	const groups: UserLocation[][] = []

	for (const location of locations) {
		const coordinates = fromLonLat([
			location.longitude,
			location.latitude,
		])

		const nearbyGroup = groups.find((group) => {
			return group.some((user) => {
				const userCoordinates = fromLonLat([
					user.longitude,
					user.latitude,
				])

				const [x1, y1] = coordinates
				const [x2, y2] = userCoordinates

				if (
					x1 === undefined
                    || y1 === undefined
                    || x2 === undefined
                    || y2 === undefined
				) {
					return false
				}

				const distance = Math.sqrt(
					Math.pow(x1 - x2, 2) +
                    Math.pow(y1 - y2, 2),
				)

				return distance <= 20
			})
		})

		if (nearbyGroup) {
			nearbyGroup.push(location)
		} else {
			groups.push([location])
		}
	}

	// Add new markers or update existing markers.
	for (const group of groups) {
		group.sort((a, b) => a.id.localeCompare(b.id))

		group.forEach((location, index) => {
			const coordinates = fromLonLat([
				location.longitude,
				location.latitude,
			])

			const angle = (2 * Math.PI * index) / group.length
			const radius = group.length > 1 ? 16 : 0

			const offset = [
				Math.cos(angle) * radius,
				Math.sin(angle) * radius,
			]

			const color = colors[index % colors.length] ?? '#2563eb'

			const existingMarker = locationSource
				.getFeatures()
				.find((feature) => feature.getId() === location.id)

			if (existingMarker) {
				const geometry = existingMarker.getGeometry()

				if (geometry instanceof Point) {
					geometry.setCoordinates(coordinates)
				}

				existingMarker.setStyle(
					getMarkerStyle(color, offset),
				)
			} else {
				const marker = new Feature({
					geometry: new Point(coordinates),
				})

				marker.setId(location.id)
				marker.setStyle(getMarkerStyle(color, offset))

				locationSource.addFeature(marker)
			}
		})
	}
}

// Make this function available to App.vue.
defineExpose({
	setLocations,
})

// Clean up the map.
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
  />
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
