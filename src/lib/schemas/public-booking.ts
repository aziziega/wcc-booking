import { z } from "zod";

export const publicBookingSchema = z.object({
  brideName: z.string().min(1, "Nama mempelai wanita wajib diisi"),
  groomName: z.string().min(1, "Nama mempelai pria wajib diisi"),
  phone: z.string().min(9, "Nomor WhatsApp tidak valid"),
  email: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  brideInstagram: z.string().optional(),
  groomInstagram: z.string().optional(),

  eventDate: z.string().min(1, "Tanggal acara wajib dipilih"),
  eventTime: z.string().optional(),
  eventType: z
    .enum(["akad", "resepsi", "lamaran", "full_day", "other"])
    .default("full_day"),
  venueName: z.string().optional(),
  location: z.string().optional(),
  picName: z.string().optional(),
  picPhone: z.string().optional(),
  contentPreferences: z.string().optional(),

  packageId: z.string().min(1, "Paket layanan wajib dipilih"),
  addonIds: z.array(z.string()).default([]),

  legalAgreed: z.literal(true, {
    errorMap: () => ({
      message: "Anda harus menyetujui syarat & ketentuan DP Non-Refundable.",
    }),
  }),
});

export type PublicBookingInput = z.infer<typeof publicBookingSchema>;
