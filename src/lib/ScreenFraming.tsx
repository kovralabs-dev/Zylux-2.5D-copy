import {createContext,useContext} from 'react';
/** Editorial coverage is applied to the world camera, never to the clipped SVG viewport. */
export type ScreenView=[number,number,number];
export const ScreenFraming=createContext<ScreenView|null>(null);
export const useScreenFraming=()=>useContext(ScreenFraming);
