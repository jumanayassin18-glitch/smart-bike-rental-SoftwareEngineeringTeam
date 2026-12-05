
const pool = require('../config/db');

// Retrieve stations and count available bikes
const getAllStations = async () => {
    const result = await pool.query(`
        SELECT
            s.station_id,
            s.area_id,
            s.name,
            s.latitude,
            s.longitude,
            s.capacity,
            s.status,
            COUNT(b.bike_id) FILTER (
                WHERE b.status = 'available'
            )::int AS available_bikes
        FROM stations s
        LEFT JOIN bikes b
            ON b.station_id = s.station_id
        GROUP BY s.station_id
        ORDER BY s.station_id
    `);

    return result.rows;
};

const createStation = async (stationData) => {
    const {
        area_id,
        name,
        latitude,
        longitude,
        capacity,
        status
    } = stationData;

    const result = await pool.query(
        `INSERT INTO stations
        (area_id, name, latitude, longitude, capacity, status)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [area_id, name, latitude, longitude, capacity, status]
    );

    return result.rows[0];
};

module.exports = { getAllStations, createStation };
