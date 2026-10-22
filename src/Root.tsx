import React from 'react';
import {Composition} from 'remotion';
import {CharSheet} from './lib/CharSheet';
import {StageTest} from './videos/stage-test/StageTest';
import {WalkCircles} from './videos/walk-circles/WalkCircles';
import {DURATION_IN_FRAMES as WALK_CIRCLES_FRAMES} from './videos/walk-circles/timeline';
import {ClockDream} from './videos/clock-dream/ClockDream';
import {DURATION_IN_FRAMES as CLOCK_DREAM_FRAMES} from './videos/clock-dream/timeline';

/* Ogni Short è una composition 1080×1920 a 30 fps con id = nome della cartella in src/videos/. */
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="clock-dream" component={ClockDream} durationInFrames={CLOCK_DREAM_FRAMES} fps={30} width={1080} height={1920} />
    {/* foglio di controllo dei personaggi e delle espressioni */}
    <Composition id="walk-circles" component={WalkCircles} durationInFrames={WALK_CIRCLES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="stage-test" component={StageTest} durationInFrames={120} fps={30} width={1080} height={1920} />
    <Composition id="char-sheet" component={CharSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
