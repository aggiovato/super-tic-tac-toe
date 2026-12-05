import type { DropMessages } from '../../sections/drop.model';

export const dropEn: DropMessages = {
  flapTurn: 'PLAYS',
  opening: 'Four in a line make a train. X starts.',
  dropped: (mover, track) => `${mover} drops a coach down track ${track}.`,
  won: (winner) => `${winner} makes a train of four.`,
  drawn: 'Draw: the yard is full.',
  rejected: (reason) =>
    reason === 'column-full'
      ? 'That track is full: pick another.'
      : reason === 'game-over'
        ? 'The game is over.'
        : 'Not a valid move.',
  status: {
    turn: (next) => `${next} to move.`,
    won: (winner) => `Game over. ${winner} wins.`,
    drawn: 'Game over, a draw.',
  },
  board: 'Yard',
  track: (track, coaches, full) =>
    `Track ${track}, ${full ? 'full' : coaches === 0 ? 'empty' : coaches === 1 ? '1 coach' : `${coaches} coaches`}`,
  howToPlay: {
    title: 'How to play',
    intro: 'Whoever makes a train of four first wins.',
    drop: 'On your turn, drop a coach down a track: it rolls to the last one.',
    train: 'Four of your coaches in a line make a train: across, down or diagonal.',
    block: 'Watch the rival: cut their train before it is complete.',
    win: 'The first train wins; a full yard with no train is a draw.',
  },
};
