/** Proof, price, trust and calm. All four must be fine before anyone can sign. */
export const SHAPES = [
  'M4 12l5 5L20 6',
  'M12 3v18M16 7q-2-2-5-1.5t-3 3 3 3.200 4 1.300 1.500 3.700-4 2.300-5-1.800',
  'M12 20C3 13 4 5 8.500 5 11 5 12 8 12 8s1-3 3.500-3C20 5 21 13 12 20Z',
  'M12 3l8 3v6q0 6-8 9-8-3-8-9V6Z',
];
/** By the engine's number for a light. */
export const STATES = ['missing', 'fine', 'trouble', 'close'] as const;
