
const { getAllStations, createStation } = require('../services/stationService');
// Handle the request to get all stations
const getStations = async (req, res) => {
    try {
        const stations = await getAllStations();

        res.status(200).json({
            message: 'Stations retrieved successfully.',
            stations: stations
        });

    } catch (error) {
        console.error('Error retrieving stations:', error.message);

        res.status(500).json({
            message: 'Server error while retrieving stations.'
        });
    }
};

const addStation = async (req, res) => {
    try {
        const {
            area_id,
            name,
            latitude,
            longitude,
            capacity,
            status
        } = req.body;

        if (
            !area_id ||
            !name ||
            latitude === undefined ||
            longitude === undefined ||
            !Number.isInteger(Number(capacity)) ||
            Number(capacity) <= 0 ||
            !status
        ) {
            return res.status(400).json({
                message: 'Please provide valid station information.'
            });
        }

        if (
            !Number.isFinite(Number(latitude)) ||
            !Number.isFinite(Number(longitude)) ||
            Number(latitude) < -90 ||
            Number(latitude) > 90 ||
            Number(longitude) < -180 ||
            Number(longitude) > 180
        ) {
            return res.status(400).json({
                message: 'Invalid GPS coordinates.'
            });
        }

        const station = await createStation({
            area_id,
            name,
            latitude,
            longitude,
            capacity: Number(capacity),
            status
        });

        res.status(201).json({
            message: 'Station created successfully.',
            station
        });

    } catch (error) {
        console.error('Error creating station:', error.message);

        res.status(500).json({
            message: 'Server error while creating station.'
        });
    }
};

module.exports = { getStations, addStation };
