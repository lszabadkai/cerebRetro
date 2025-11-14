declare module 'canvas-confetti' {
  export interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    ticks?: number;
    origin?: {
      x?: number;
      y?: number;
    };
    disableForReducedMotion?: boolean;
  }

  type ConfettiFunction = (options?: ConfettiOptions) => Promise<null> | null;

  const confetti: ConfettiFunction;
  export default confetti;
}
