import { describe, expect, it } from "vitest";
import {
  accountSchema,
  identitySchema,
  otpSchema,
  validatePhoto,
  MAX_PHOTO_BYTES,
  OTP_RESEND_SECONDS,
} from "./auth-validation";

const account = {
  name: "Investor Contoh",
  email: "contoh@example.com",
  phone: "081234567890",
  password: "contoh123",
  confirm: "contoh123",
  consent: true,
};
const identity = {
  nik: "1234567890123456",
  birthplace: "Jakarta",
  birthDate: "2000-01-01",
  occupation: "PNS",
  ktp: "preview",
  selfie: "preview",
};
describe("Auth form validation", () => {
  it("requires at least 8 password characters", () => {
    expect(
      accountSchema.safeParse({ ...account, password: "1234567", confirm: "1234567" }).success,
    ).toBe(false);
    expect(accountSchema.safeParse(account).success).toBe(true);
  });
  it("requires matching password confirmation", () => {
    expect(accountSchema.safeParse({ ...account, confirm: "different" }).success).toBe(false);
  });
  it("requires explicit terms consent", () => {
    expect(accountSchema.safeParse({ ...account, consent: false }).success).toBe(false);
  });
  it("accepts any six-digit demo OTP only", () => {
    expect(otpSchema.safeParse("987654").success).toBe(true);
    expect(otpSchema.safeParse("12345").success).toBe(false);
    expect(otpSchema.safeParse("12345a").success).toBe(false);
  });
  it("requires exactly 16 numeric NIK digits", () => {
    expect(identitySchema.safeParse(identity).success).toBe(true);
    expect(identitySchema.safeParse({ ...identity, nik: "123456789012345" }).success).toBe(false);
    expect(identitySchema.safeParse({ ...identity, nik: "123456789012345a" }).success).toBe(false);
  });
  it("requires both identity photos", () => {
    expect(identitySchema.safeParse({ ...identity, ktp: "" }).success).toBe(false);
    expect(identitySchema.safeParse({ ...identity, selfie: "" }).success).toBe(false);
  });
  it("allows image files up to 5 MB", () => {
    expect(MAX_PHOTO_BYTES).toBe(5 * 1024 * 1024);
    expect(validatePhoto({ type: "image/jpeg", size: MAX_PHOTO_BYTES })).toBe(null);
    expect(validatePhoto({ type: "image/jpeg", size: MAX_PHOTO_BYTES + 1 })).not.toBe(null);
  });
  it("rejects non-image uploads", () => {
    expect(validatePhoto({ type: "application/pdf", size: 100 })).not.toBe(null);
  });
  it("uses a 30-second resend delay", () => {
    expect(OTP_RESEND_SECONDS).toBe(30);
  });
});
