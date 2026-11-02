import React from 'react';
import {Composition} from 'remotion';
import {COVERS} from './covers/Covers';
import {CharSheet, MedSheet, WW2Sheet} from './lib/CharSheet';
import {StageTest} from './videos/stage-test/StageTest';
import {ThreeDemo} from './videos/three-demo/ThreeDemo';
import {DURATION as THREE_DEMO_FRAMES} from './videos/three-demo/shot';
import {ThreeCutout} from './videos/three-cutout/ThreeCutout';
import {CastSheet as DWCast} from './videos/dumbest-wars/CastSheet';
import {DumbWars} from './videos/dumbest-wars/DumbWars';
import {DURATION_IN_FRAMES as DUMB_WARS_FRAMES} from './videos/dumbest-wars/timeline';
import {PigTrial} from './videos/pig-trial/PigTrial';
import {WindowFall} from './videos/window-fall/WindowFall';
import {Mincemeat} from './videos/operation-mincemeat/Mincemeat';
import {Eyelash} from './videos/eyelash/Eyelash';
import {EmuSheet} from './videos/emu-war/EmuSheet';
import {BunnyCast, BunnySheet} from './videos/napoleon-bunnies/BunnySheet';
import {MoonSheet} from './videos/moon-hoax/MoonSheet';
import {MailedMay} from './videos/mailed-may/MailedMay';
import {SpaceSheet} from './lib/space/SpaceSheet';
import {SpaceHelmet} from './videos/space-helmet/SpaceHelmet';
import {DURATION_IN_FRAMES as SPACE_HELMET_FRAMES} from './videos/space-helmet/timeline';
import {DURATION_IN_FRAMES as MAILED_MAY_FRAMES} from './videos/mailed-may/timeline';
import {MoonHoax} from './videos/moon-hoax/MoonHoax';
import {DURATION_IN_FRAMES as MOON_HOAX_FRAMES} from './videos/moon-hoax/timeline';
import {NapoleonBunnies} from './videos/napoleon-bunnies/NapoleonBunnies';
import {DURATION_IN_FRAMES as BUNNIES_FRAMES} from './videos/napoleon-bunnies/timeline';
import {EmuWar} from './videos/emu-war/EmuWar';
import {DURATION_IN_FRAMES as EMU_WAR_FRAMES} from './videos/emu-war/timeline';
import {DURATION_IN_FRAMES as EYELASH_FRAMES} from './videos/eyelash/timeline';
import {DURATION_IN_FRAMES as MINCEMEAT_FRAMES} from './videos/operation-mincemeat/timeline';
import {DURATION_IN_FRAMES as WINDOW_FALL_FRAMES} from './videos/window-fall/timeline';
import {DURATION_IN_FRAMES as PIG_TRIAL_FRAMES} from './videos/pig-trial/timeline';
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
    <Composition id="pig-trial" component={PigTrial} durationInFrames={PIG_TRIAL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="window-fall" component={WindowFall} durationInFrames={WINDOW_FALL_FRAMES} fps={30} width={1080} height={1920} />
    {/* video lungo 16:9 */}
    <Composition id="eyelash" component={Eyelash} durationInFrames={EYELASH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="emu-war" component={EmuWar} durationInFrames={EMU_WAR_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="moon-hoax" component={MoonHoax} durationInFrames={MOON_HOAX_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="moon-sheet" component={MoonSheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="space-helmet" component={SpaceHelmet} durationInFrames={SPACE_HELMET_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="mailed-may" component={MailedMay} durationInFrames={MAILED_MAY_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="napoleon-bunnies" component={NapoleonBunnies} durationInFrames={BUNNIES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="dumbest-wars" component={DumbWars} durationInFrames={DUMB_WARS_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="operation-mincemeat" component={Mincemeat} durationInFrames={MINCEMEAT_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="stage-test" component={StageTest} durationInFrames={120} fps={30} width={1080} height={1920} />
    {/* prova three.js: apertura di napoleon-bunnies in 3D vero (render con --gl=swangle) */}
    <Composition id="three-demo" component={ThreeDemo} durationInFrames={THREE_DEMO_FRAMES} fps={30} width={1080} height={1920} />
    {/* prova three.js "B": stessi personaggi 2D come sagome nel mondo 3D */}
    <Composition id="three-cutout" component={ThreeCutout} durationInFrames={THREE_DEMO_FRAMES} fps={30} width={1080} height={1920} />
    {/* copertine (miniature) degli Short: node tools/covers.mjs */}
    {COVERS.map((c) => (
      <Composition key={c.id} id={`cover-${c.id}`} component={c.component} durationInFrames={1} fps={30} width={c.w ?? 1080} height={c.h ?? 1920} />
    ))}
    <Composition id="char-sheet" component={CharSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="med-sheet" component={MedSheet} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="emu-sheet" component={EmuSheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="bunny-sheet" component={BunnySheet} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="bunny-cast" component={BunnyCast} durationInFrames={60} fps={30} width={1080} height={1920} />
    <Composition id="dw-cast" component={DWCast} durationInFrames={3} fps={30} width={1920} height={1080} />
    <Composition id="space-sheet" component={SpaceSheet} durationInFrames={6} fps={30} width={1080} height={1920} />
    <Composition id="ww2-sheet" component={WW2Sheet} durationInFrames={3} fps={30} width={1920} height={1080} />
  </>
);
