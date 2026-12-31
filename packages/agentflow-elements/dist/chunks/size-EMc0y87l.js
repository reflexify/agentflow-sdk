import { r } from "./text-nqJFThPf.js";
// src/kit/size.ts
function t(t) {
	let n = r(t) ? "vi-VN" : "en-GB", e = (r) => new Intl.NumberFormat(n, {
		style: "unit",
		unit: r,
		unitDisplay: "short",
		maximumFractionDigits: 1
	}), i = new Intl.NumberFormat(n, { maximumFractionDigits: 0 }), a = e("kilobyte"), o = e("megabyte");
	return (r) => r == null || !Number.isFinite(r) || r < 0 ? "" : r < 1024 ? `${i.format(r)} B` : r < 1048576 ? a.format(r / 1024) : o.format(r / 1024 / 1024);
}
export { t };
