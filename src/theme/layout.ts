export const FIGMA_FRAME_WIDTH = 402;

export function getDesignScale(screenWidth: number) {
  return Math.min(1.12, Math.max(0.88, screenWidth / FIGMA_FRAME_WIDTH));
}
