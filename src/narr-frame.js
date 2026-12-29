// The frame the videos' overlays are written on: 720 wide for a tall video, 1280 x 720 for a wide one (long video 4). narration.js sets
// `globalThis.__narrWide` before any file that draws is loaded. FY: a height of the tall frame, as a height of this one.
export const WIDE = !!globalThis.__narrWide, VW = WIDE ? 1280 : 720, FY = (y) => (WIDE ? y * 0.5625 : y);
