import React from 'react';
export default function LeftPanel(){
  const items = ['Report','Data','Model','DAX','TMDL'];
  return (
    <div className="left">
      {items.map(i=> <div key={i} title={i} className="icon">{i[0]}</div>)}
    </div>
  );
}
