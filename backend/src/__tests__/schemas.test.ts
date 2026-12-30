import { describe, expect, it } from "vitest";
import { medicineSchema, pharmacySchema, pharmacistSchema } from "../routes/admin.js";

describe("pharmacy admin validation schemas", () => {
  it("defaults catalogue records to medicine", () => {
    const result = medicineSchema.safeParse({ name: "Paracetamol" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.itemType).toBe("medicine");
  });

  it("accepts medical devices as a distinct catalogue type", () => {
    const result = medicineSchema.safeParse({ name: "Digital thermometer", itemType: "medical_device" });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.itemType).toBe("medical_device");
  });

  it("rejects negative PTR and PTC values", () => {
    expect(medicineSchema.safeParse({ name: "Test medicine", priceToRetailer: -1 }).success).toBe(false);
    expect(medicineSchema.safeParse({ name: "Test medicine", priceToConsumer: -1 }).success).toBe(false);
  });

  it("accepts blank optional pharmacy contact and logo fields", () => {
    const result = pharmacySchema.safeParse({
      legalName: "Sample Pharmacy",
      licenceHolderName: "Sample Holder",
      premisesAddress: "12 Sample Road, Agra, Uttar Pradesh",
      phone: "",
      whatsapp: "",
      email: "",
      openingHours: "",
      mapUrl: "",
      logoUrl: "",
      description: ""
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBeUndefined();
      expect(result.data.logoUrl).toBeUndefined();
    }
  });

  it("requires an explicit pharmacist photo-consent confirmation and version", () => {
    const base = { name: "Sample Pharmacist", registrationNumber: "REG-001", photoUrl: "https://example.com/pharmacist.jpg" };
    expect(pharmacistSchema.safeParse({ ...base, photoConsentAccepted: false, photoConsentVersion: "pharmacist-photo-consent-v1" }).success).toBe(false);
    expect(pharmacistSchema.safeParse({ ...base, photoConsentAccepted: true, photoConsentVersion: "pharmacist-photo-consent-v1", appointmentStart: "2026-01-01T00:00:00.000Z" }).success).toBe(true);
  });

  it("rejects invalid pharmacy mode", () => {
    expect(pharmacySchema.safeParse({
      legalName: "Sample Pharmacy",
      pharmacyType: "online",
      licenceHolderName: "Sample Holder",
      premisesAddress: "12 Sample Road, Agra, Uttar Pradesh"
    }).success).toBe(false);
  });
});
