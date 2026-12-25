/** Text styles that several screens share. */
import { css } from '#css';

/** The small gold line above a name or a title. */
export const seatTag = css.raw({
  color: 'accent',
  fontSize: '0.77rem',
  fontWeight: 'bold',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  _max1250: { fontSize: '0.69rem' },
  _max760: { fontSize: '0.63rem' },
});
