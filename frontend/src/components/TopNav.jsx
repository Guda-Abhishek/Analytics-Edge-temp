import React from 'react';
export default function TopNav(){
  return (
    <div className="top">
      <div style={{display:'flex',alignItems:'center',gap:12}}>
        <div style={{width:36,height:36,background:'#0006',borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center'}}>≡</div>
        <div style={{fontWeight:700}}>Analytics-Edge Clone</div>
        <input placeholder="Search datasets, reports..." style={{marginLeft:12,width:320}} />
      </div>
      <div style={{display:'flex',alignItems:'center',gap:8}}>
        <button>Save</button>
        <div style={{width:36,height:36,background:'#0006',borderRadius:6}}></div>
      </div>
    </div>
  )
}
