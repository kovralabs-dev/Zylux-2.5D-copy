import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CoverTitle} from '../../covers/Covers';
import {Chicken} from '../../lib/Chicken';
import {Character} from '../../lib/Character';
import {FONT_PRINT} from '../../lib/fonts';
import {Barn,Stump,Ticket} from './sets';
import {FilmFX} from './MikeHeadless';
export const CoverMike:React.FC=()=> <AbsoluteFill><svg width={1080} height={1920}><Barn t={0}/><g transform="translate(196 1665) scale(1.23)"><Character who="mikeFarmer" expr="surprised" look={1} armR={55} armL={30}/></g><Stump x={720} y={1515} s={1.5}/><g transform="translate(670 1240) scale(1.67)"><Chicken t={0} bow wing={.35}/></g><path d="M705 685 Q880 620 920 710" stroke="#efcb6b" strokeWidth={17} fill="none"/><path d="M891 684 L927 721 L939 676" stroke="#efcb6b" strokeWidth={17} fill="none"/><Ticket x={727} y={1670} s={.7} r={-13}/><g transform="translate(260 1700) rotate(5)"><rect x={-172} y={-68} width={344} height={130} rx={20} fill="#2d5142" stroke="#d8b263" strokeWidth={7}/><text x={0} y={20} textAnchor="middle" fontFamily={FONT_PRINT} fontSize={63} fill="#ffe3a8">18 MONTHS!</text></g></svg><FilmFX frame={0}/><AbsoluteFill style={{background:'linear-gradient(180deg,rgba(15,22,14,.45),transparent 38%)'}}/><CoverTitle l1="NO HEAD." l2="STILL FAMOUS." y={285}/></AbsoluteFill>;
