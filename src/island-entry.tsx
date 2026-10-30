import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {IslandShip,IslandCover} from './videos/island-ship/IslandShip';
const Root=()=> <>
 <Composition id="island-ship" component={IslandShip} width={1080} height={1920} fps={30} durationInFrames={1569}/>
 <Composition id="cover-island-ship" component={IslandCover} width={1080} height={1920} fps={30} durationInFrames={1}/>
</>;
registerRoot(Root);
