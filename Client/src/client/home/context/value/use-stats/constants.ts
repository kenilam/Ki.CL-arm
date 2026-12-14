/** How often the readout is told, in milliseconds (D186). */
const EVERY = 1000;

/** How many reports the pace and load graphs show, how many frames the frame-time graph shows and the lows are read over, and how many reports apart the memory graph takes a point. */
const HISTORY = { minute: 60, frames: 240, lows: 3600, memory: 5 };

export { EVERY, HISTORY };
