/** Named states and screen widths. A smaller width wins over a larger one. */
export const conditions = {
  max980: '@media (max-width: 980px)',
  max760: '@media (max-width: 760px)',
  max720: '@media (max-width: 720px)',
  max700: '@media (max-width: 700px)',
  max620: '@media (max-width: 620px)',
  max580: '@media (max-width: 580px)',
  max570: '@media (max-width: 570px)',
  max480: '@media (max-width: 480px)',
  max400: '@media (max-width: 400px)',
  chosen: '&[aria-pressed="true"]',
  inChosen: '[aria-pressed="true"] > &',
  inOpenCard: '[aria-pressed="true"] &',
};
