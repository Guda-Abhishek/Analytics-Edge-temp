import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import DataGrid from "react-data-grid";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid, PieChart, Pie, Cell, LineChart, Line,
} from "recharts";

export default function DashboardView({ file, analysis }) {
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [chartType, setChartType] = useState("bar");

  useEffect(() => {
    if (!file) return;

    setRows([]);
    setColumns([]);
    setChartData(null);

    const parseFile = async () => {
      try {
        let blob;

        if (!(file instanceof Blob) && file.path) {
          const res = await fetch(`http://localhost:5000/uploads/${file.filename}`);
          blob = await res.blob();
        } else {
          blob = file;
        }

        if (file.name?.endsWith(".csv") || file.filename?.endsWith(".csv")) {
          const text = await blob.text();
          const result = Papa.parse(text, { header: true });
          const cols = result.meta.fields.map((f) => ({ key: f, name: f }));
          setColumns(cols);
          setRows(result.data);
        } else if (
          file.name?.endsWith(".xlsx") ||
          file.filename?.endsWith(".xlsx")
        ) {
          const arrayBuffer = await blob.arrayBuffer();
          const workbook = XLSX.read(arrayBuffer, { type: "array" });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const json = XLSX.utils.sheet_to_json(sheet);
          const cols = Object.keys(json[0] || {}).map((k) => ({
            key: k,
            name: k,
          }));
          setColumns(cols);
          setRows(json);
        }
      } catch (err) {
        console.error("File parsing failed:", err);
      }
    };

    parseFile();
  }, [file]);

  const handleOperation = (op) => {
    if (!selectedColumn) {
      alert("Select a column first!");
      return;
    }

    const updated = [...rows];

    switch (op) {
      case "sum":
        const total = updated.reduce(
          (sum, row) => sum + Number(row[selectedColumn] || 0),
          0
        );
        alert(`Sum of ${selectedColumn}: ${total}`);
        break;

      case "multiply":
        for (let row of updated) {
          row[selectedColumn] = Number(row[selectedColumn] || 0) * 2;
        }
        setRows([...updated]);
        break;

      case "delete":
        setColumns(columns.filter((c) => c.key !== selectedColumn));
        setRows(
          updated.map((r) => {
            const newRow = { ...r };
            delete newRow[selectedColumn];
            return newRow;
          })
        );
        break;

      case "sortAsc":
        updated.sort((a, b) =>
          a[selectedColumn] > b[selectedColumn] ? 1 : -1
        );
        setRows([...updated]);
        break;

      case "sortDesc":
        updated.sort((a, b) =>
          a[selectedColumn] < b[selectedColumn] ? 1 : -1
        );
        setRows([...updated]);
        break;

      default:
        break;
    }
  };

  const handleApply = () => {
    if (rows.length === 0 || columns.length === 0) {
      alert("No data to visualize!");
      return;
    }

    // Prepare chart data — pick first 2 numeric columns if available
    const numericCols = columns.filter((col) =>
      rows.some((r) => !isNaN(Number(r[col.key])))
    );

    if (numericCols.length < 1) {
      alert("No numeric columns to visualize!");
      return;
    }

    const chartReadyData = rows.map((r, i) => {
      const obj = { index: i + 1 };
      numericCols.forEach((col) => {
        obj[col.name] = Number(r[col.key]) || 0;
      });
      return obj;
    });

    setChartData(chartReadyData);
  };

  return (
    <div style={{ padding: "1rem" }}>
      <h2>📊 Dashboard</h2>

      {rows.length === 0 ? (
        <div>No data available yet. Upload a CSV or Excel file.</div>
      ) : (
        <>
          <div style={{ marginBottom: "1rem" }}>
            <label>
              Select Column:
              <select
                onChange={(e) => setSelectedColumn(e.target.value)}
                value={selectedColumn || ""}
              >
                <option value="">-- Select --</option>
                {columns.map((col) => (
                  <option key={col.key} value={col.key}>
                    {col.name}
                  </option>
                ))}
              </select>
            </label>

            <button onClick={() => handleOperation("sum")}>Sum</button>
            <button onClick={() => handleOperation("multiply")}>×2</button>
            <button onClick={() => handleOperation("delete")}>Delete Col</button>
            <button onClick={() => handleOperation("sortAsc")}>Sort ↑</button>
            <button onClick={() => handleOperation("sortDesc")}>Sort ↓</button>

            {/* 🟢 NEW APPLY BUTTON */}
            <button
              style={{ marginLeft: "1rem", background: "#4CAF50", color: "white" }}
              onClick={handleApply}
            >
              Apply & Visualize
            </button>

            {/* Chart type selection */}
            {chartData && (
              <select
                style={{ marginLeft: "1rem" }}
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="pie">Pie Chart</option>
              </select>
            )}
          </div>

          {/* 🧮 Data Grid */}
          <div style={{ height: "50vh", marginBottom: "2rem" }}>
            <DataGrid columns={columns} rows={rows} />
          </div>

          {/* 📈 Visualization */}
          {chartData && (
            <div style={{ textAlign: "center" }}>
              <h3>📈 Data Visualization ({chartType})</h3>

              {chartType === "bar" && (
                <BarChart width={800} height={400} data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="index" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {columns.slice(0, 2).map((c, idx) => (
                    <Bar key={c.key} dataKey={c.name} fill={idx ? "#82ca9d" : "#8884d8"} />
                  ))}
                </BarChart>
              )}

              {chartType === "line" && (
                <LineChart width={800} height={400} data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="index" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  {columns.slice(0, 2).map((c, idx) => (
                    <Line key={c.key} type="monotone" dataKey={c.name} stroke={idx ? "#82ca9d" : "#8884d8"} />
                  ))}
                </LineChart>
              )}

              {chartType === "pie" && (
                <PieChart width={400} height={400}>
                  <Pie
                    dataKey={columns[0].name}
                    data={chartData.slice(0, 10)}
                    cx="50%"
                    cy="50%"
                    outerRadius={150}
                    fill="#8884d8"
                    label
                  >
                    {chartData.slice(0, 10).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={["#8884d8", "#82ca9d", "#ffc658"][index % 3]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
