/** The languages with words for the computer to set. */
export type WordsLang = 'es' | 'en';

/**
 * A language's words, loaded on demand: each list is its own chunk, fetched when the computer is
 * first asked for a word in that language (the service worker keeps it for playing offline).
 */
export const loadWords = (lang: WordsLang): Promise<readonly string[]> =>
  lang === 'es'
    ? import('./words.es').then((module) => module.WORDS_ES)
    : import('./words.en').then((module) => module.WORDS_EN);

/**
 * A few words always at hand, for when a language's list cannot load (offline before it was ever
 * fetched, or a chunk gone after a deploy): the computer still sets a word, and the game goes on.
 */
export const FALLBACK_WORDS: Readonly<Record<WordsLang, readonly string[]>> = {
  es: [
    'tren',
    'vagón',
    'andén',
    'billete',
    'estación',
    'viajero',
    'maleta',
    'destino',
    'túnel',
    'puente',
    'montaña',
    'playa',
    'ciudad',
    'campana',
    'reloj',
    'mapa',
    'brújula',
    'ventana',
    'linterna',
    'locomotora',
    'maquinista',
    'equipaje',
    'horario',
    'parada',
  ],
  en: [
    'train',
    'coach',
    'platform',
    'ticket',
    'station',
    'traveller',
    'suitcase',
    'journey',
    'tunnel',
    'bridge',
    'mountain',
    'beach',
    'city',
    'bell',
    'clock',
    'map',
    'compass',
    'window',
    'lantern',
    'locomotive',
    'driver',
    'luggage',
    'timetable',
    'signal',
  ],
};
