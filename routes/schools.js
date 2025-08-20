import { Router } from 'express';
import pool from '../db.js';
import { addSchoolSchema, listSchoolsQuerySchema } from '../validators/schools.js';

const router = Router();

// Helper to format Zod errors consistently
function badRequest(res, zerr) {
  return res.status(400).json({
    error: 'validation_error',
    details: zerr.flatten ? zerr.flatten().fieldErrors : zerr,
  });
}

// POST /addSchool
router.post('/addSchool', async (req, res) => {
  try {
    // Ensure numbers, not strings
    const parsed = addSchoolSchema.parse({
      ...req.body,
      latitude: typeof req.body.latitude === 'string' ? Number(req.body.latitude) : req.body.latitude,
      longitude: typeof req.body.longitude === 'string' ? Number(req.body.longitude) : req.body.longitude,
    });

    const { name, address, latitude, longitude } = parsed;

    const sql = `
      INSERT INTO schools (name, address, latitude, longitude)
      VALUES (?, ?, ?, ?)
    `;

    const [result] = await pool.execute(sql, [name, address, latitude, longitude]);

    return res.status(201).json({
      message: 'school_added',
      id: result.insertId,
      school: { id: result.insertId, name, address, latitude, longitude },
    });
  } catch (err) {
    if (err.name === 'ZodError') return badRequest(res, err);
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

// GET /listSchools?lat=..&lng=..
router.get('/listSchools', async (req, res) => {
  try {
    const parsed = listSchoolsQuerySchema.safeParse(req.query);
    if (!parsed.success) return badRequest(res, parsed.error);

    const { lat, lng } = parsed.data;

    // Haversine in MySQL (distance in KM)
    const sql = `
      SELECT
        id, name, address, latitude, longitude,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(latitude)) * COS(RADIANS(longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )) AS distance_km
      FROM schools
      ORDER BY distance_km ASC;
    `;

    const [rows] = await pool.execute(sql, [lat, lng, lat]);

    return res.json({
      count: rows.length,
      schools: rows.map(r => ({
        id: r.id,
        name: r.name,
        address: r.address,
        latitude: r.latitude,
        longitude: r.longitude,
        distance_km: r.distance_km !== null ? Number(r.distance_km.toFixed(3)) : null,
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal_error' });
  }
});

export default router;