import React from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function RibbonBar({ setCurrentFile, setAnalysis, setView }) {
  const navigate = useNavigate();

  const getData = () => document.getElementById("fileInput").click();

  const onFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("file", file);

    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Please login first.");

      // Upload file
      const uploadRes = await axios.post("http://localhost:5000/api/upload", fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      const uploaded = uploadRes.data.file;
      setCurrentFile(uploaded);

      // Analyze file
      const analyzeRes = await axios.post(
        "http://localhost:5000/api/analyze",
        { filePath: uploaded.path },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAnalysis(analyzeRes.data);
      alert("File uploaded and analyzed successfully!");
    } catch (err) {
      console.error(err);
      alert("Upload or analysis failed: " + (err.response?.data?.error || err.message));
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login"); // ✅ works with React Router
    if (setView) setView("signin");
  };

  return (
    <div className="ribbon">
      <div className="toolbar-group">
        <div style={{ fontWeight: 700 }}>Home</div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={getData}>Get Data</button>
          <input
            id="fileInput"
            type="file"
            style={{ display: "none" }}
            onChange={onFile}
          />
          <button
            onClick={() => {
              const el = document.getElementById("transformButton");
              if (el) el.click();
            }}
          >
            Transform Data
          </button>
        </div>
      </div>
      <div style={{ marginLeft: "auto" }} className="toolbar-group">
        <button onClick={logout}>Logout</button>
      </div>
    </div>
  );
}
