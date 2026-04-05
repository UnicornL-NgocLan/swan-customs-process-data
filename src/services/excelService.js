import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export const readExcel = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);

  const sheet = workbook.Sheets[workbook.SheetNames[0]];

  return XLSX.utils.sheet_to_json(sheet, { defval: 0 });
};

export const exportExcel = (data) => {
  const ws = XLSX.utils.json_to_sheet(data);

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Result");

  const buffer = XLSX.write(wb, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([buffer], {
    type: "application/octet-stream",
  });

  saveAs(blob, "output.xlsx");
};
