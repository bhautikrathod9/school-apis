import { z } from 'zod';

export const addSchoolSchema = z.object({
  name: z.string().trim().min(1, 'name is required'),
  address: z.string().trim().min(1, 'address is required'),
  latitude: z
    .number({ invalid_type_error: 'latitude must be a number' })
    .min(-90)
    .max(90),
  longitude: z
    .number({ invalid_type_error: 'longitude must be a number' })
    .min(-180)
    .max(180),
});

export const listSchoolsQuerySchema = z.object({
  lat: z
    .preprocess((v) => (v === undefined ? undefined : Number(v)), z
      .number({ invalid_type_error: 'lat must be a number' })
      .min(-90)
      .max(90)),
  lng: z
    .preprocess((v) => (v === undefined ? undefined : Number(v)), z
      .number({ invalid_type_error: 'lng must be a number' })
      .min(-180)
      .max(180)),
});