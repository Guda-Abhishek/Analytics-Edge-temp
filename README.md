# Analytics-Edge-like MERN + Python Analytics (Simplified)

Features:
- Analytics-Edge-like UI: TopNavBar, MenuBar, RibbonBar, LeftPanel, MainCanvas, RightPanels
- Upload CSV/XLSX (Get Data), analyze via Python (pandas)
- Transform data (filter, group, sort, scale)
- Save and load dashboard layouts to MongoDB
- /api/getdata endpoint compatible with Analytics-Edge Web connector

Requirements:
- Node.js (v14+; you have v22)
- Python 3.x (you have 3.13)
- MongoDB running locally or Atlas

Python packages:
  pip install pandas openpyxl

Run:
- Backend:
    cd backend
    npm install
    npm start
- Frontend:
    cd frontend
    npm install
    npm start

Notes:
- Backend uses PYTHON env var; default 'python'
- Frontend uses a simplified Tailwind-like CSS (no Tailwind install required)


**Users backup:** Registered users are appended to `backend/users.xlsx` (contains Full Name, Email, Phone, PasswordHash, CreatedAt).
