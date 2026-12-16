import catalog from "@/lib/provinceCatalog.json";

export const provinces = catalog;
export type RegionalRecord = { province_code: string; month: string; customers: number | null; revenue: number | null };
const aliases: Record<string, string[]> = {
  "08": ["Hà Giang"], "15": ["Yên Bái"], "19": ["Bắc Kạn"], "25": ["Vĩnh Phúc", "Hòa Bình"],
  "24": ["Bắc Giang"], "33": ["Thái Bình"], "31": ["Hải Dương"], "37": ["Nam Định", "Hà Nam"],
  "44": ["Quảng Bình"], "46": ["Thừa Thiên Huế"], "48": ["Quảng Nam"], "51": ["Kon Tum"],
  "52": ["Bình Định"], "56": ["Ninh Thuận"], "66": ["Phú Yên"], "68": ["Đắk Nông", "Bình Thuận"],
  "75": ["Bình Phước"], "79": ["TP HCM", "TPHCM", "HCM", "Sài Gòn", "Bình Dương", "Bà Rịa Vũng Tàu", "Vũng Tàu"],
  "80": ["Long An"], "82": ["Tiền Giang"], "86": ["Bến Tre", "Trà Vinh"], "91": ["Kiên Giang"],
  "92": ["Hậu Giang", "Sóc Trăng"], "96": ["Bạc Liêu"],
};
const normalize = (value: string) => value.toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
const addressNames = provinces.flatMap((province) => [province.name, ...(aliases[province.code] ?? [])].map((name) => ({ code: province.code, name: normalize(name) })));
export function addressProvince(address: string): string | null {
  const text = ` ${normalize(address)} `;
  const matches = addressNames.map((province) => ({ ...province, index: text.lastIndexOf(` ${province.name} `) })).filter((province) => province.index >= 0);
  matches.sort((a, b) => b.index - a.index || b.name.length - a.name.length);
  return matches[0]?.code ?? null;
}
export function previousMonth(month: string) {
  const [year, value] = month.split("-").map(Number);
  return value === 1 ? `${year - 1}-12` : `${year}-${String(value - 1).padStart(2, "0")}`;
}
export function revenueChange(current: number | null, previous: number | null) {
  if (current === null || previous === null) return { label: "Chưa đủ dữ liệu", amount: null, percent: null, direction: "missing" };
  const amount = current - previous;
  return { label: amount > 0 ? "Tăng" : amount < 0 ? "Giảm" : "Không đổi", amount, percent: previous === 0 ? null : amount / previous * 100, direction: amount > 0 ? "up" : amount < 0 ? "down" : "flat" };
}
