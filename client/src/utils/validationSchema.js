import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().min(1, 'Address label is required'),
  street: z.string().min(5, 'Street address must be at least 5 characters'),
  landmark: z.string().optional(),
  city: z.string().min(2, 'City name is required'),
  state: z.string().min(2, 'State name is required'),
  pincode: z.string()
    .regex(/^\d{6}$/, 'Pincode must be exactly 6 digits')
    .length(6, 'Pincode must be 6 digits'),
  mobileNumber: z.string()
    .regex(/^\d{10}$/, 'Mobile number must be exactly 10 digits')
    .length(10, 'Mobile number must be 10 digits'),
  isDefault: z.boolean().optional().default(false)
});

// export type AddressFormData = z.infer<typeof addressSchema>;