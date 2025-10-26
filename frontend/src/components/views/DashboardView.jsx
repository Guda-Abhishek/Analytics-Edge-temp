import React from 'react';
export default function DashboardView({ file, analysis }){
  return (
    <div>
      <h3>Report View</h3>
      <p style={{color:'#bbb'}}>Use the ribbon to Get Data and Transform Data. Visualizations appear here.</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
        <div style={{height:240,background:'#111',borderRadius:6}}>Chart Area 1</div>
        <div style={{height:240,background:'#111',borderRadius:6}}>Chart Area 2</div>
        <div style={{height:240,background:'#111',borderRadius:6}}>Chart Area 3</div>
        <div style={{height:240,background:'#111',borderRadius:6}}>Chart Area 4</div>
      </div>
      {analysis && <div style={{marginTop:12}}><h4>Data Sample</h4><pre style={{maxHeight:200,overflow:'auto',background:'#0004',padding:8}}>{JSON.stringify(analysis.sample.slice(0,10),null,2)}</pre></div>}
    </div>
  );
}
