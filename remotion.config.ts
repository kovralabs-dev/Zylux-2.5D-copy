import {Config} from '@remotion/cli/config';

// JPEG per frame = render più veloce
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
