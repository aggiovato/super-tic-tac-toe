// Public API of the Stop Spell computer (`@spell/ai`): it sets a word for its level, from the
// words of the language played (`loadWords`, one chunk per language, loaded on demand).
export { chooseMove, chooseWord, LEVELS, type ComputerOptions, type Level } from './computer';
export { FALLBACK_WORDS, loadWords, type WordsLang } from './words';
