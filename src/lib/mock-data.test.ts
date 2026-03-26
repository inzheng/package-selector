import { getDocumentsForPackage, validateSelection, getSelection, saveSelection } from "./mock-data";

describe("getDocumentsForPackage", () => {
  it("should only include buyer + shared for buyer type", () => {
    const docs = getDocumentsForPackage("buyer");
    expect(docs.every((d) => d.party === "buyer" || d.party === "shared")).toBe(true);
    // sanity check — there should be at least a few of each
    expect(docs.some((d) => d.party === "buyer")).toBe(true);
    expect(docs.some((d) => d.party === "shared")).toBe(true);
  });

  it("should only include seller + shared for seller type", () => {
    const docs = getDocumentsForPackage("seller");
    const parties = [...new Set(docs.map((d) => d.party))];
    expect(parties.sort()).toEqual(["seller", "shared"]);
  });
});

describe("validateSelection", () => {
  test("all docs selected → no errors", () => {
    const allKeys = getDocumentsForPackage("buyer").map((d) => d.key);
    expect(validateSelection("buyer", allKeys)).toEqual([]);
  });

  test("omitting a mandatory doc fails", () => {
    const optional = getDocumentsForPackage("buyer")
      .filter((d) => !d.mandatory)
      .map((d) => d.key);
    const errs = validateSelection("buyer", optional);
    expect(errs.length).toBeGreaterThan(0);
    // should mention the missing doc by name
    expect(errs.some((e) => e.toLowerCase().includes("required") || e.toLowerCase().includes("mandatory"))).toBe(true);
  });

  test("unknown key is rejected", () => {
    const mandatory = getDocumentsForPackage("seller")
      .filter((d) => d.mandatory)
      .map((d) => d.key);
    const errs = validateSelection("seller", [...mandatory, "doesnt-exist"]);
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain("doesnt-exist");
  });

  test("can't put a seller doc into a buyer package", () => {
    const buyerMandatory = getDocumentsForPackage("buyer")
      .filter((d) => d.mandatory)
      .map((d) => d.key);
    // grant-deed is seller-only
    const errs = validateSelection("buyer", [...buyerMandatory, "grant-deed"]);
    expect(errs.length).toBe(1);
  });
});

describe("store", () => {
  test("nothing saved → null", () => {
    expect(getSelection("nonexistent", "buyer")).toBeNull();
  });

  test("round-trip save/get", () => {
    saveSelection("C-100", "buyer", ["buyer-info-sheet", "e-sign-agreement"]);
    expect(getSelection("C-100", "buyer")).toEqual(["buyer-info-sheet", "e-sign-agreement"]);
  });

  test("buyer and seller don't interfere", () => {
    saveSelection("C-200", "buyer", ["pcor"]);
    saveSelection("C-200", "seller", ["grant-deed"]);
    expect(getSelection("C-200", "buyer")).toEqual(["pcor"]);
    expect(getSelection("C-200", "seller")).toEqual(["grant-deed"]);
  });
});
