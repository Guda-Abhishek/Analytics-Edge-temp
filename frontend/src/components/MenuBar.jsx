import React from 'react';
export default function MenuBar(){
  const tabs = ['File','Home','Insert','Modeling','View','Optimize','Help'];
  return (
    <div className="menu">
      {tabs.map(t=> <div key={t} style={{padding:'6px 10px',borderRadius:6}}>{t}</div>)}
      <div style={{marginLeft:'auto'}}><button>Share</button></div>
    </div>
  );
}
