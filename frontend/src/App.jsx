import React, { useState, useEffect } from 'react';
import TopNav from './components/TopNav';
import MenuBar from './components/MenuBar';
import RibbonBar from './components/RibbonBar';
import LeftPanel from './components/LeftPanel';
import MainCanvas from './components/MainCanvas';
import RightPanels from './components/RightPanels';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';

export default function App(){
  const [currentFile, setCurrentFile] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [layout, setLayout] = useState(null);
  const [user, setUser] = useState(null);
  const [view, setView] = useState('signin'); // signin | signup | app

  useEffect(()=>{
    const token = localStorage.getItem('token');
    if (token) {
      // optionally verify token by calling a protected endpoint - for now assume logged in
      setUser({}); setView('app');
    }
  },[]);

  const onLoggedIn = (u) => { setUser(u); setView('app'); };

  if (view !== 'app' && !user) {
    return view === 'signin' ? <Login onLoginLink={setView} onLoggedIn={onLoggedIn} /> : <Register onLoginLink={setView} onLoggedIn={onLoggedIn} />;
  }

  return (
    <div className="app">
      <LeftPanel />
      <div className="main">
        <TopNav />
        <MenuBar />
        <RibbonBar setCurrentFile={setCurrentFile} setAnalysis={setAnalysis} />
        <div className="canvas">
          <MainCanvas file={currentFile} analysis={analysis} layout={layout} />
          <div className="right" style={{width:320}}>
            <RightPanels analysis={analysis} />
          </div>
        </div>
      </div>
    </div>
  );
}