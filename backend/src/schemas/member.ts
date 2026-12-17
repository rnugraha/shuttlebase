import { z } from "zod";

const levelEnum = z.enum([
  "C_MINUS",
  "C_PLUS",
  "C_PLUS_PLUS",
  "B_MINUS",
  "B_PLUS",
  "A",
]);
const statusEnum = z.enum([
  "ACTIVE",
  "INACTIVE",
  "PENDING",
  "WAITLIST",
  "TRYOUT",
]);
const paymentStatusEnum = z.enum(["PAID", "UNPAID", "OVERDUE", "EXEMPT"]);

export const createMemberSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.email("Invalid email"),
  phone: z.string().min(1, "Phone is required"),
  pronoun: z.string().min(1, "Pronoun is required"),
  dob: z.string().min(1, "Date of birth is required"),
  street: z.string().optional(),
  postcode: z.string().optional(),
  place: z.string().optional(),
  country: z.string().optional(),
  photoUrl: z.string().optional(),
  description: z.string().max(150).optional(),
  socialMediaConsent: z.boolean().optional(),
  level: levelEnum.optional(),
  status: statusEnum.optional(),
  paymentStatus: paymentStatusEnum.optional(),
  paidAt: z.string().optional(),
});

export const updateMemberSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.email().optional(),
  phone: z.string().optional(),
  pronoun: z.string().optional(),
  dob: z.string().optional(),
  street: z.string().optional(),
  postcode: z.string().optional(),
  place: z.string().optional(),
  country: z.string().optional(),
  photoUrl: z.string().optional(),
  description: z.string().max(150).optional(),
  socialMediaConsent: z.boolean().optional(),
  level: levelEnum.optional(),
  status: statusEnum.optional(),
  paymentStatus: paymentStatusEnum.optional(),
  paidAt: z.string().optional(),
});

export { levelEnum, statusEnum, paymentStatusEnum };
export type CreateMemberInput = z.infer<typeof createMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
