import { z } from "zod";

export const BloodGroupSchema = z.enum([
  "A+",
  "A-",
  "B+",
  "B-",
  "O+",
  "O-",
  "AB+",
  "AB-",
]);

export const PatientSchema = z.object({
  patientId: z.string(),
  name: z.string().min(1),
  age: z.number().int().min(0),
  gender: z.string().min(1),
  dateOfBirth: z.string().datetime(),
  phone: z.string().min(6),
  email: z.string().email().nullable(),
  bloodGroup: BloodGroupSchema,
  address: z.string().min(1),
  city: z.string().min(1),
  pincode: z.string().min(4),
  allergies: z.string().nullable(),
  chronicConditions: z.string().nullable(),
  emergencyContact: z.string().nullable(),
  emergencyPhone: z.string().nullable(),
  height: z.number().nullable(),
  weight: z.number().nullable(),
  profilePhotoKey: z.string().nullable(),
  documents: z.array(
    z.object({
      name: z.string(),
      s3Key: z.string(),
      type: z.string(),
      uploadedAt: z.string().datetime(),
    }),
  ),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const CreatePatientInputSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.coerce.number().int().min(0, "Age is required"),
  gender: z.string().min(1, "Gender is required"),
  dateOfBirth: z.string().optional().default(() => new Date(0).toISOString()),
  phone: z.string().min(6, "Phone is required"),
  email: z.string().email().nullable().optional().default(null),
  bloodGroup: BloodGroupSchema,
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  pincode: z.string().min(4, "Pincode is required"),
  allergies: z.string().nullable().optional().default(null),
  chronicConditions: z.string().nullable().optional().default(null),
  emergencyContact: z.string().nullable().optional().default(null),
  emergencyPhone: z.string().nullable().optional().default(null),
  height: z.coerce.number().nullable().optional().default(null),
  weight: z.coerce.number().nullable().optional().default(null),
});

export const UpdatePatientInputSchema = CreatePatientInputSchema.partial().extend({
  // allow updating DOB explicitly
  dateOfBirth: z.string().optional(),
});

export type Patient = z.infer<typeof PatientSchema>;
export type CreatePatientInput = z.infer<typeof CreatePatientInputSchema>;
export type UpdatePatientInput = z.infer<typeof UpdatePatientInputSchema>;

