import type React from 'react';

/* Un'inquadratura del montaggio: inizio (s), disegno e transizione d'ingresso. */
export type InType = 'cut' | 'dissolve' | 'whip' | 'whipUp' | 'whipL' | 'flash' | 'dip' | 'stamp' | 'folder' | 'shutter' | 'periscope' | 'wave' | 'paper';
export type Seg = {start: number; render: (t: number) => React.ReactNode; in?: {type: InType; d?: number; label?: string}};
