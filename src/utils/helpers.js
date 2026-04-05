export const formatDate = (date) => {
  if (!date) return "";

  // nếu đã là Date object
  if (date instanceof Date) {
    return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
  }

  // nếu là string DD.MM.YYYY
  if (typeof date === "string" && date.includes(".")) {
    const [day, month, year] = date.split(".");

    return `${day.padStart(2, "0")}.${month.padStart(2, "0")}.${year}`;
  }

  // fallback (Excel numeric date)
  const d = new Date(date);

  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
};

export const toNumber = (val) => {
  if (!val) return 0;

  return Number(String(val).replace(/,/g, "").trim()) || 0;
};

export const formatAmount = (num) => {
  const abs = Math.abs(Math.round(num));
  return abs.toString().padStart(14, "0") + "-";
};

export const parseDescription = (desc) => {
  if (!desc) return { prefix: "", number: 0, full: "" };

  const clean = String(desc).trim();

  const match = clean.match(/(.*?)(\d+)$/);

  if (!match) {
    return { prefix: clean, number: 0, full: clean };
  }

  return {
    prefix: match[1],
    number: Number(match[2]), // ép kiểu chắc chắn
    full: clean,
  };
};
