import express from 'express';
import ExcelJS from 'exceljs';
const router = express.Router();

// Accept JSON in body and return an XLSX file
router.post('/', async (req, res) => {
  try {
    const data = req.body; // expecting array of objects or object with key->array
    if (!data) return res.status(400).json({ error: 'No JSON data provided' });

    let rows = [];
    if (Array.isArray(data)) rows = data;
    else if (typeof data === 'object') {
      // attempt to convert object of arrays to rows by index
      const keys = Object.keys(data);
      const length = Math.max(...keys.map(k => (data[k] || []).length));
      for (let i = 0; i < length; i++) {
        const row = {};
        for (const k of keys) row[k] = (data[k] && data[k][i]) !== undefined ? data[k][i] : '';
        rows.push(row);
      }
    } else { return res.status(400).json({ error: 'Unsupported JSON structure' }); }

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Sheet1');
    if (rows.length === 0) {
      sheet.addRow([]);
    } else {
      const headers = Object.keys(rows[0]);
      sheet.addRow(headers);
      for (const r of rows) sheet.addRow(headers.map(h => r[h]));
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="data.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;