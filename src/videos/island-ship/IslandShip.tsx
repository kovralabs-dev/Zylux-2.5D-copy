import React from 'react';
import {AbsoluteFill,Audio,getInputProps,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {renderSVG} from './render-svg.mjs';
loadFont({family:'Montserrat',url:staticFile('assets/fonts/montserrat-800.woff2'),weight:'800'});
loadFont({family:'Luckiest Guy',url:staticFile('assets/fonts/luckiestguy-400.ttf'),weight:'400'});
export const IslandShip: React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig();
 const props=getInputProps() as {stills?:boolean};
 return <AbsoluteFill style={{background:'#5A9494'}}>
  <AbsoluteFill dangerouslySetInnerHTML={{__html:renderSVG(frame/fps)}}/>
  {!props.stills&&<Audio src={staticFile('videos/island-ship/master.wav')}/>}
 </AbsoluteFill>;
};
export const IslandCover: React.FC=()=> <AbsoluteFill dangerouslySetInnerHTML={{__html:renderSVG(.6,{cover:true})}}/>;
