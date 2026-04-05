import { FIELD_MAP } from "../utils/constants";
import { formatDate, toNumber, parseDescription, formatAmount } from "../utils/helpers";

// ===== SPLIT SEQUENCE =====
const splitSequences = (items) => {
  const result = [];
  let current = [items[0]];

  for (let i = 1; i < items.length; i++) {
    const prev = Number(items[i - 1].parsed.number);
    const curr = Number(items[i].parsed.number);

    if (curr === prev + 1) {
      current.push(items[i]);
    } else {
      result.push(current);
      current = [items[i]];
    }
  }

  result.push(current);
  return result;
};

// ===== SUM =====
const sumField = (arr, field) => {
  return arr.reduce((sum, item) => {
    return sum + toNumber(item[field]);
  }, 0);
};

// ===== BUILD TEXT (FINAL LOGIC) =====
const buildText = (first, last, length) => {
  if (length === 1) return first.parsed.full;

  const prefix = first.parsed.prefix;
  const firstNum = first.parsed.number;
  const lastNum = last.parsed.number;

  const firstStr = String(firstNum);
  const lastStr = String(lastNum);

  const sameHundred = Math.floor(firstNum / 100) === Math.floor(lastNum / 100);

  // ✅ cùng hàng trăm → rút gọn
  if (sameHundred) {
    const shortLast = lastStr.slice(-2);
    return `${prefix}${firstStr}-${shortLast}`;
  }

  // ❌ khác hàng trăm → giữ nguyên
  return `${prefix}${firstStr}-${lastStr}`;
};

// ===== MAIN =====
export const transformData = (data) => {
  const groups = {};

  // ===== GROUP BY DATE + STORE =====
  data.forEach((row) => {
    const date = formatDate(row[FIELD_MAP.DATE]);
    const store = row[FIELD_MAP.STORE];

    const key = `${date}_${store}`;

    if (!groups[key]) groups[key] = [];

    groups[key].push({
      ...row,
      parsed: parseDescription(row[FIELD_MAP.DESCRIPTION]),
    });
  });

  let output = [];

  // ===== PROCESS =====
  Object.values(groups).forEach((group) => {
    // ===== STEP 1: GROUP BY HUNDRED =====
    const hundredGroups = {};

    group.forEach((item) => {
      const hundred = Math.floor(item.parsed.number / 100);

      if (!hundredGroups[hundred]) hundredGroups[hundred] = [];

      hundredGroups[hundred].push(item);
    });

    // ===== STEP 2: SPLIT SEQUENCE =====
    Object.values(hundredGroups).forEach((items) => {
      items.sort((a, b) => Number(a.parsed.number) - Number(b.parsed.number));

      const sequences = splitSequences(items);

      // ===== STEP 3: BUILD OUTPUT =====
      sequences.forEach((seq) => {
        const first = seq[0];
        const last = seq[seq.length - 1];

        const text = buildText(first, last, seq.length);

        const tax450084 = sumField(seq, FIELD_MAP.TAX_450084);
        const tax306200 = sumField(seq, FIELD_MAP.TAX_306200);
        const cbpgTax = sumField(seq, FIELD_MAP.CBPG_TAX);
        const et = sumField(seq, FIELD_MAP.ET);

        const totalAmount = tax450084 + tax306200 + cbpgTax + et;

        output.push({
          "Bank Acct.": "",
          Transaction: "OG",
          "Value date": formatDate(first[FIELD_MAP.DATE]),
          Amount: formatAmount(totalAmount),
          Allocation: "",
          "GL Acct": "",
          "Line item text": text,
          "import tax 450084": tax450084,
          "import tax 306200": tax306200,
          "CBPG tax": cbpgTax,
          "environment tax": et,
        });
      });
    });
  });

  return output;
};
