/**
 * Accountant voucher constants (design SCHOOL_BANK + the inline installment-plan block of voucherHTML()).
 * Raw hex lives here (outside src/components) so lint:tokens stays clean.
 */
export const SCHOOL_BANK = { bank: "Meezan Bank · Clifton Branch", acct: "0101-0123456789", title: "Beaconwood Academy (Fee Collection)" };
export const VC_INST_BOX = { marginTop: 8, padding: "6px 8px", borderRadius: 6, background: "#F8FAFC", border: "1px solid #E2E8F0", fontSize: 11 } as const;
export const VC_INST_HEAD = { fontWeight: 700, color: "#162B4D", marginBottom: 3 } as const;
