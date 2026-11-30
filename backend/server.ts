
import express from 'express'
import cors from 'cors'

interface UserLocation {
	id: string
	latitude: number
	longitude: number
	updatedAt: string
}

const app = express()
const PORT = 3001

const locations = new Map<string, UserLocation>()

app.use(cors({
	origin: 'http://localhost:5173',
}))

app.use(express.json())

// Check whether the backend is running.
app.get('/api/health', (_request, response) => {
	response.json({
		status: 'ok',
		message: 'Live Location API is running',
	})
})

// Receive and store a user's location.
app.post('/api/locations', (request, response) => {
	const { id, latitude, longitude } = request.body as {
		id?: unknown
		latitude?: unknown
		longitude?: unknown
	}

	if (
		typeof id !== 'string'
		|| id.trim() === ''
		|| typeof latitude !== 'number'
		|| typeof longitude !== 'number'
		|| !Number.isFinite(latitude)
		|| !Number.isFinite(longitude)
		|| latitude < -90
		|| latitude > 90
		|| longitude < -180
		|| longitude > 180
	) {
		response.status(400).json({
			error: 'Invalid location data',
		})
		return
	}

	const location: UserLocation = {
		id,
		latitude,
		longitude,
		updatedAt: new Date().toISOString(),
	}

	locations.set(id, location)

	response.status(201).json({
		message: 'Location received',
		location,
	})
})

// Return active users and remove inactive users.
app.get('/api/locations', (_request, response) => {
	const currentTime = Date.now()
	const inactiveTime = 30 * 1000

	for (const [id, location] of locations) {
		const lastUpdate = new Date(location.updatedAt).getTime()

		if (currentTime - lastUpdate > inactiveTime) {
			locations.delete(id)
		}
	}

	response.json(Array.from(locations.values()))
})

// Start the backend server.
app.listen(PORT, () => {
	console.log(`Backend server running at http://localhost:${PORT}`)
})
