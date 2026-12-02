import type { ChallengeMessages } from '../../sections/challenge.model';

export const challengeEn: ChallengeMessages = {
  title: 'Tactical challenge',
  picker: 'Challenge',
  levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
  solvedMark: ' ✓',
  goal: 'You play X. Send the rival where any move hands you the game: win in two.',
  findKey: 'Find the key move.',
  defending: 'The rival looks for a way out…',
  finish: 'That was it! Finish the game.',
  saved: (board, cell) => `The rival holds out on board ${board}, cell ${cell}. Try another.`,
  missed: 'One move won it. Try again.',
  solved: 'Challenge solved!',
  retry: 'Try again',
  next: 'Next challenge',
  exit: 'Back',
};
