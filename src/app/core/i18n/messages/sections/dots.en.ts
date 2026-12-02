import type { DotsMessages } from '../../sections/dots.model';

export const dotsEn: DotsMessages = {
  flapTurn: 'PLAYS',
  opening: 'Join two dots. Close a box to play again.',
  drew: (mover) => `${mover} drew a line.`,
  closed: (mover, boxes) =>
    boxes === 1
      ? `${mover} closes a box and goes again.`
      : `${mover} closes ${boxes} boxes and goes again.`,
  won: (winner, theirs, others) => `${winner} wins ${theirs} to ${others}.`,
  drawn: 'Draw.',
  rejected: (reason) =>
    reason === 'line-taken'
      ? 'Line already drawn.'
      : reason === 'game-over'
        ? 'The game is over.'
        : 'Not a valid line.',
  status: {
    turn: (next) => `${next} to move.`,
    won: (winner) => `Game over. ${winner} wins.`,
    drawn: 'Game over, a draw.',
  },
  tallyStatus: (x, o) => `Boxes: X ${x}, O ${o}.`,
  board: 'Dot board',
  line: (orientation, row, col, owner) =>
    (orientation === 'h'
      ? `Horizontal line, row ${row}, dots ${col} and ${col + 1}`
      : `Vertical line, column ${col}, dots ${row} and ${row + 1}`) +
    (owner ? `, ${owner}'s` : ', free'),
  size: 'Board',
  sizeName: (boxes) => `${boxes}×${boxes}`,
  confirmSize: 'Switch and clear',
  howToPlay: {
    title: 'How to play',
    intro: 'Whoever closes more boxes wins.',
    draw: 'On your turn, join two neighbouring dots.',
    close: 'Close a box’s fourth side: it is yours and you go again.',
    careful: 'Mind the third side: it gives the box away.',
    win: 'With no lines left, more boxes wins.',
  },
};
