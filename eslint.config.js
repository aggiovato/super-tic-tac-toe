// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const prettier = require('eslint-config-prettier');

/*
 * Functional blocks. Each has an index.ts and a tsconfig `paths` alias. Shared blocks live in
 * src/app/core/<block>/, src/app/<block>/ or packages/game-core/src/<block>/ (alias @<block>); each game's
 * pure layers in packages/game-core/src/<folder>/<layer>/ and its app layers in src/app/features/games/<folder>/<layer>/ (alias
 * @<game>/<layer>). A new game adds its alias and folder to GAMES (scripts/check-architecture.mjs checks they match
 * the catalog).
 */
const GAMES = {
  super3t: 'super3t',
  classic: 'classic',
  dots: 'dots',
  fleet: 'fleet',
  crack: 'crack',
  drop: 'drop',
  spell: 'spell',
};
const GAME_ALIASES = Object.keys(GAMES).join('|');
const LAYERS = 'core|ai|challenge|session|state|ui';
const SHARED =
  'tictac|catalog|protocol|match|online|account|layout|library|history|launcher|profile|rooms|games|device|catalogue|pwa|storage|i18n|preferences|ui';
const BLOCK_ALIASES = `(?:${GAME_ALIASES})/(?:${LAYERS})|${SHARED}`;

const BLOCK_BOUNDARIES = [
  {
    regex: `^\\.{1,2}/(?:.*/)?(?:${LAYERS}|${SHARED}|games)(?:/|$)`,
    message: 'Import another block through its alias (e.g. "@super3t/core"), not a relative path.',
  },
  {
    regex: `^@(?:${BLOCK_ALIASES})/(?!testing$|preview$|worker$)`,
    message: 'Import the block alias (e.g. "@super3t/core"), not its internal files.',
  },
];

/** Every game's files may not import another game: what they share goes to `@tictac` or `@ui`. */
const OTHER_GAMES = Object.entries(GAMES)
  .map(([alias, folder]) => ({
    others: Object.keys(GAMES).filter((other) => other !== alias),
    folder,
  }))
  .filter(({ others }) => others.length > 0)
  .map(({ others, folder }) => ({
    files: [`packages/game-core/src/${folder}/**/*.ts`, `src/app/features/games/${folder}/**/*.ts`],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: `ImportDeclaration[source.value=/^@(?:${others.join('|')})\\//]`,
          message: 'A game never imports another game.',
        },
      ],
    },
  }));

const PLAIN_TYPESCRIPT = {
  regex: '^(?:@angular/|@ngrx/|rxjs(?:/|$))',
  message: '@tictac and the core, ai and challenge of every game are plain TypeScript.',
};

const NO_APP_LAYERS = {
  regex: `^@(?:(?:${GAME_ALIASES})/(?:challenge|session|state|ui)|match|account|layout|library|history|launcher|profile|rooms|games|device|catalogue|pwa|storage|i18n|preferences|ui)(?:/|$)`,
  message: 'core, ai and challenge must not import app layers.',
};

// Lines that count in a function are code: blank lines and comments are skipped.
const EFFECTIVE = { skipBlankLines: true, skipComments: true };

// Size and shape limits. A file past them is split into components or helpers, not raised.
const SIZE_LIMITS = {
  // Every line of a file counts, comments too: no .ts or .html file (specs and e2e included) is
  // longer than 500 lines.
  'max-lines': ['error', { max: 500 }],
  'max-lines-per-function': ['error', { max: 80, ...EFFECTIVE }],
  complexity: ['error', 15],
  'max-depth': ['error', 4],
  'max-params': ['error', 4],
  'max-nested-callbacks': ['error', 3],
};

module.exports = defineConfig([
  {
    ignores: [
      'dist/',
      'coverage/',
      '.angular/',
      // wrangler's local state and bundles (`task api:dev`, the e2e API server).
      '**/.wrangler/',
      'node_modules/',
      'test-results/',
      'playwright-report/',
      'blob-report/',
      'docs/',
      '.claude/skills/',
      '.impeccable/',
      '.archify/',
    ],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      tseslint.configs.stylisticTypeChecked,
      angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: __dirname },
    },
    processor: angular.processInlineTemplates,
    rules: {
      ...SIZE_LIMITS,
      eqeqeq: ['error', 'always'],
      // Only the bootstrap reports a fatal error to the console.
      'no-console': ['error', { allow: ['error'] }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      // Components may also enhance a native element through an attribute selector
      // (`button[app-button]`), like Angular Material's `mat-button`.
      '@angular-eslint/component-selector': [
        'error',
        { type: ['element', 'attribute'], prefix: 'app', style: 'kebab-case' },
      ],
    },
  },
  {
    // Blocks talk to each other only through their alias (`@core`), which points to the block's
    // index.ts. No relative path into another block, no alias into a block's files.
    files: ['src/app/**/*.ts'],
    rules: { 'no-restricted-imports': ['error', { patterns: BLOCK_BOUNDARIES }] },
  },
  {
    // Opponents and challenges do not depend on Angular, NgRx, RxJS or app layers.
    files: ['packages/game-core/src/*/ai/**/*.ts', 'packages/game-core/src/*/challenge/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [PLAIN_TYPESCRIPT, NO_APP_LAYERS] },
      ],
    },
  },
  {
    // An engine depends on nothing else: no framework, no app layer, no opponent.
    files: ['packages/game-core/src/*/core/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            PLAIN_TYPESCRIPT,
            NO_APP_LAYERS,
            { regex: `^@(?:${GAME_ALIASES})/ai(?:/|$)`, message: 'core must not import ai.' },
          ],
        },
      ],
    },
  },
  {
    // The family's shared base: plain TypeScript that no game's layer may leak into.
    files: ['packages/game-core/src/tictac/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            PLAIN_TYPESCRIPT,
            NO_APP_LAYERS,
            { regex: `^@(?:${GAME_ALIASES})/`, message: '@tictac never imports a game.' },
          ],
        },
      ],
    },
  },
  {
    // The catalog: the games as plain data and their engines, for the app and, later, the server.
    // Plain TypeScript that reads each game's engine only.
    files: ['packages/game-core/src/catalog/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            PLAIN_TYPESCRIPT,
            NO_APP_LAYERS,
            {
              regex: `^@(?:${GAME_ALIASES})/(?:ai|challenge)(?:/|$)`,
              message: "@catalog reads each game's core only.",
            },
          ],
        },
      ],
    },
  },
  {
    // The online protocol: plain types shared by the app and the API Worker.
    files: ['packages/game-core/src/protocol/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [PLAIN_TYPESCRIPT, NO_APP_LAYERS] },
      ],
    },
  },
  {
    // The API Worker: plain TypeScript in the Workers runtime; the engines through @catalog and the
    // game cores, never the app's Angular layers.
    files: ['packages/api/**/*.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [PLAIN_TYPESCRIPT, NO_APP_LAYERS] },
      ],
    },
  },
  ...OTHER_GAMES,
  {
    // Specs read as one long `describe` of scenarios: longer callbacks and nested suites, but the
    // same 500 lines per file (split by topic past them).
    files: ['**/*.spec.ts', 'e2e/**/*.ts'],
    rules: {
      'max-lines-per-function': 'off',
      'max-nested-callbacks': ['error', 5],
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: { 'max-lines': SIZE_LIMITS['max-lines'] },
  },
  {
    files: ['**/*.js'],
    extends: [eslint.configs.recommended],
    languageOptions: {
      sourceType: 'commonjs',
      globals: { require: 'readonly', module: 'writable', __dirname: 'readonly' },
    },
  },
  prettier,
]);
