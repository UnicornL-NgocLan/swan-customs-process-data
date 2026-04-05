import React from "react";
import { readExcel, exportExcel } from "../services/excelService";
import { transformData } from "../services/transformService";

const FileUploader = () => {
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const data = await readExcel(file);
      const result = transformData(data);
      exportExcel(result);
    } catch (err) {
      console.error(err);
      alert("Error processing file");
    }
  };

  return (
    <div>
      <input type="file" accept=".xlsx, .xls" onChange={handleUpload} />
    </div>
  );
};

export default FileUploader;
