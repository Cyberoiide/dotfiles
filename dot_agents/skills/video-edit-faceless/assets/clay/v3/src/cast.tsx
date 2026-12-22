// The looks of the wings reel: rewrite them for each episode.
import { WOMAN, type Look } from "./people";

export const ME: Look = { top: "#2f6fd0", sleeves: "#f4f1ea", legs: "#2d3140", hair: "#5a3a22", num: "7" };
export const ME_PJ: Look = { top: "#7f9a8c", sleeves: "#7f9a8c", legs: "#7f9a8c", hair: ME.hair };
export const BRO: Look = { ...ME, top: "#3c9a5f", sleeves: "#3c9a5f", cap: "#e0552e", brim: false, num: "8", belly: 1.1 };
export const HER: Look = { ...WOMAN, top: "#a5527f", sleeves: "#a5527f", dress: "#a5527f", hair: "#3f2618" };
export const HER_PJ: Look = { ...HER, top: "#b9a4dc", sleeves: "#b9a4dc", dress: "#b9a4dc" };
export const DOC: Look = { top: "#f3f0e8", sleeves: "#f3f0e8", legs: "#4a4e57", hair: "#a9a9a4", glasses: "clear", stetho: true };
export const PAL1: Look = { top: "#f2c14e", sleeves: "#f2c14e", legs: "#3a3f4d", hair: "#1f1a17" };
export const PAL2: Look = { top: "#7a52a8", sleeves: "#7a52a8", legs: "#3a3f4d", hair: "#e3bd5e" };
