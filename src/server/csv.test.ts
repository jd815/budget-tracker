import { describe, expect, it } from "vitest";
import { parseAmount, parseBankCsv, parseDate } from "./csv.js";

const header =
  '"Processing Date","Partner Name","Partner IBAN","BIC/SWIFT","Partner Account Number","Bank code","Amount","Currency","Message for me","Sender Address","Message for recipient","Recipient\'s address","Note","Category","Own account name","Own Account Number"\r\n';
const row = (d: string, p: string, a: string, c: string) =>
  `"${d}","${p}","","","","","${a}","CZK","","","","","","${c}","Standard account","123/0800"\r\n`;
const utf16 = (s: string) => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(s, "utf16le")]);

describe("csv", () => {
  it("parses amounts with thousands separators", () => {
    expect(parseAmount("-1,058.00")).toBe(-1058);
    expect(() => parseAmount("abc")).toThrow();
  });
  it("converts dd.mm.yyyy to ISO", () => {
    expect(parseDate("01.12.2026")).toBe("2026-12-01");
  });
  it("decodes UTF-16 and keeps accents", () => {
    const [t] = parseBankCsv(utf16(header + row("01.12.2026", "X", "-5.00", "Restaurants & cafés")));
    expect(t).toMatchObject({ date: "2026-12-01", amount: -5, category: "Restaurants & cafés", bankCategory: "Restaurants & cafés", source: "ceska-sporitelna", partnerAccount: "" });
  });
  it("gives repeated identical rows distinct, stable ids", () => {
    const buf = utf16(header + row("01.12.2026", "Cafe", "-50.00", "Cafes") + row("01.12.2026", "Cafe", "-50.00", "Cafes"));
    const a = parseBankCsv(buf);
    expect(new Set(a.map((t) => t.id)).size).toBe(2);
    expect(parseBankCsv(buf).map((t) => t.id)).toEqual(a.map((t) => t.id));
  });
  it("rejects unknown formats", () => {
    expect(() => parseBankCsv(Buffer.from("a,b\n1,2\n"))).toThrow(/Unrecognised/);
  });
});
