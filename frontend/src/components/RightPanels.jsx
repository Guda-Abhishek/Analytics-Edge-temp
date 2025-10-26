import React from 'react';
export default function RightPanels({ analysis }){
  return (
    <>
      <div className="panel">
        <h4>Filters</h4>
        <p>Drag fields here to create filters</p>
      </div>
      <div className="panel">
        <h4>Visualizations</h4>
        <p>Pick a visual type, configure fields and formatting</p>
      </div>
      <div className="panel">
        <h4>Data</h4>
        <p>Columns, types and sample values</p>
        {analysis && analysis.column_names && <ul>{analysis.column_names.map(c=> <li key={c}>{c}</li>)}</ul>}
      </div>
    </>
  );
}
