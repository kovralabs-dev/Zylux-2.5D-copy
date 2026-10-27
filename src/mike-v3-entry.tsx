import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {MikeV3} from './videos/mike-v3/Edit';
import {Cover} from './videos/mike-v3/Cover';
const Root=()=> <><Composition id="MikeV3" component={MikeV3} durationInFrames={1504} fps={30} width={1080} height={1920}/><Composition id="MikeV3Cover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920}/></>;
registerRoot(Root);
