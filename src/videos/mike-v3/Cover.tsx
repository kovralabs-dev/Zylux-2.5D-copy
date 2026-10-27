import React from 'react';
import {AbsoluteFill} from 'remotion';
import '../../lib/fonts';
import {Bird,Farm,Frame,Person,Stump} from './art';

export const Cover:React.FC=()=> <AbsoluteFill><Frame t={0}><Farm t={0}/>
 <circle cx="620" cy="740" r="480" fill="#ffe9ae" opacity=".17"/>
 <Person who="mikeFarmer" x={250} y={1460} s={1.7} t={0} expr="surprised" look={1} armR={55}/>
 <Stump x={700} y={1530} s={1.65}/><Bird x={700} y={1380} s={1.9} t={0} wing={.6}/>
 <g fontFamily="'Luckiest Guy',sans-serif" textAnchor="middle" paintOrder="stroke" stroke="#252219" strokeWidth="22" strokeLinejoin="round">
  <text x="540" y="190" fontSize="148" fill="#fff">NO HEAD.</text>
  <text x="540" y="355" fontSize="136" fill="#00eaff">STILL ALIVE.</text>
 </g>
 </Frame></AbsoluteFill>;
