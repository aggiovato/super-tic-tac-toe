import type { Messages } from '../messages.model';
import { accountEs } from './account.es';
import { roomsEs } from './rooms.es';

/** Spanish: the default for browsers set to any Spanish locale. */
export const es: Messages = {
  langName: 'Español',
  flap: { free: 'LIBRE', wins: 'GANA', draw: 'TABLAS' },
  departureLabel: 'Siguiente turno',
  opening: 'Cierra tres tableros en línea. Tu casilla elige el tablero del rival.',
  forced: (mover, cell, next) => `${mover} jugó la ${cell}: ${next} va al tablero ${cell}.`,
  freeChoice: (mover, cell, next) => `${mover} jugó la ${cell}, tablero cerrado: ${next} elige.`,
  preview: (next, board) =>
    board === null ? `Aquí, ${next} elige tablero.` : `Aquí, ${next} va al tablero ${board}.`,
  rejected: (reason, board) => {
    switch (reason) {
      case 'wrong-board':
        return `Juega en el tablero ${board ?? ''}.`;
      case 'board-closed':
        return 'Tablero cerrado: elige otro.';
      case 'cell-occupied':
        return 'Casilla ocupada.';
      case 'game-over':
        return 'La partida terminó.';
      case 'invalid-coordinates':
        return 'Jugada no válida.';
    }
  },
  won: (winner) => `${winner} gana: tres tableros en línea.`,
  drawn: 'Tablas: nadie hizo línea.',
  status: {
    forced: (next, board) => `Turno de ${next}. Debe jugar en el tablero ${board}.`,
    free: (next) => `Turno de ${next}. Puede elegir cualquier tablero abierto.`,
    won: (winner) => `Partida terminada. Gana ${winner}.`,
    drawn: 'Partida terminada en tablas.',
  },
  boardLabel: 'Tablero de juego',
  board: (board) => `Tablero ${board}`,
  openBoard: (board) => `Abrir el tablero ${board}`,
  cell: (board, cell, mark) => `Tablero ${board}, casilla ${cell}, ${mark ?? 'vacía'}`,
  closedWon: (board, winner) => `Tablero ${board}, ganado por ${winner}`,
  closedDrawn: (board) => `Tablero ${board}, en tablas`,
  showAll: 'Ver todos',
  defaultName: (index) => `Jugador ${index}`,
  opponent: 'Rival',
  opponents: { beginner: 'Novato', intermediate: 'Veterano', advanced: 'Maestro' },
  opponentNotes: {
    beginner: 'Juega rápido y con poca cabeza: se le escapan tus amenazas.',
    intermediate: 'Para lo que ve venir y busca sus propias líneas.',
    advanced: 'Piensa varias jugadas por delante. No regala nada.',
  },
  recordAgainst: (won, drawn, lost) => `Tu balance: ${won} G · ${drawn} E · ${lost} P`,
  draws: 'Tablas',
  score: 'Marcador de la serie',
  turnTag: { yours: 'TU TURNO', theirs: 'SU TURNO', plays: 'JUEGA' },
  // Not "Revancha": that is only the loser's word; the next game is for both.
  rematch: 'Otra partida',
  undo: 'Deshacer',
  howToPlay: {
    title: 'Cómo se juega',
    intro: 'Nueve tres en raya en uno.',
    board: 'Haz tres en raya en un tablero pequeño y es tuyo. Lleno sin línea, no es de nadie.',
    destination: 'Tu casilla elige el tablero del rival: la de la esquina, a la misma esquina.',
    target: 'Juega en el tablero naranja. Si te mandan a uno cerrado, eliges tú.',
    win: 'Gana quien cierre tres tableros en línea.',
    guide: 'El letrero de arriba dice a quién le toca y dónde.',
    practise: 'Practicar un reto',
    play: 'Jugar',
    skip: 'Saltar',
  },
  challenge: {
    title: 'Reto táctico',
    picker: 'Reto',
    levels: { easy: 'Fácil', medium: 'Medio', hard: 'Difícil' },
    solvedMark: ' ✓',
    goal: 'Juegas con X. Manda al rival donde cualquier jugada te dé la partida: ganas en dos.',
    findKey: 'Busca la jugada clave.',
    defending: 'El rival busca salida…',
    finish: '¡Esa era! Remata la partida.',
    saved: (board, cell) =>
      `El rival se salva en el tablero ${board}, casilla ${cell}. Prueba otra.`,
    missed: 'Había una jugada ganadora. Reinténtalo.',
    solved: '¡Reto resuelto!',
    retry: 'Reintentar',
    next: 'Siguiente reto',
    exit: 'Volver',
  },
  classic: {
    flapTurn: 'JUEGA',
    opening: 'Tres en línea gana. Empieza X.',
    played: (mover, cell) => `${mover} jugó la ${cell}.`,
    won: (winner) => `${winner} gana: tres en línea.`,
    drawn: 'Tablas: tablero lleno.',
    rejected: (reason) =>
      reason === 'cell-occupied'
        ? 'Casilla ocupada.'
        : reason === 'game-over'
          ? 'La partida terminó.'
          : 'Jugada no válida.',
    status: {
      turn: (next) => `Turno de ${next}.`,
      won: (winner) => `Partida terminada. Gana ${winner}.`,
      drawn: 'Partida terminada en tablas.',
    },
    board: 'Tablero',
    cell: (cell, mark) => `Casilla ${cell}, ${mark ?? 'vacía'}`,
  },
  save: {
    quota: 'Sin espacio para guardar.',
    failed: 'No se pudo guardar.',
    unavailable: 'Este navegador no guarda partidas.',
    conflict: 'Partida abierta en otra pestaña.',
    retry: 'Reintentar',
    reload: 'Recargar',
  },
  update: {
    available: 'Hay una versión nueva.',
    apply: 'Actualizar',
    unsaved: 'Versión nueva: si actualizas, pierdes las jugadas sin guardar.',
    applyAnyway: 'Actualizar igual',
    applying: 'Actualizando…',
  },
  history: {
    open: 'Historial',
    title: (game) => `Historial de ${game}`,
    back: 'Volver',
    sections: 'Partes del historial',
    results: 'Resultados',
    byLevel: 'Contra la máquina',
    level: 'Nivel',
    wins: 'Victorias',
    draws: 'Tablas',
    losses: 'Derrotas',
    humans: (count) =>
      count === 1 ? '1 partida a dos personas.' : `${count} partidas a dos personas.`,
    recent: 'Últimas salidas',
    empty: (game) => `Aún no has terminado ninguna partida de ${game}.`,
    won: 'Ganaste',
    lost: 'Perdiste',
    draw: 'Tablas',
    winner: (name) => `Gana ${name}`,
    moves: (count) => `${count} jugadas`,
    board: (variant) => `${variant}×${variant}`,
    totals: (wins, draws, losses) =>
      `Contra la máquina: ${wins} victorias, ${draws} tablas y ${losses} derrotas.`,
    flapResult: { won: 'V', drawn: 'T', lost: 'D' },
    strip: (count) =>
      count === 1
        ? 'El resultado de la última partida'
        : `Resultados de las ${count} últimas partidas`,
    playFirst: 'Jugar la primera',
    error: 'No se pudo leer el historial de este dispositivo.',
    onlineNote: 'Las partidas online no se guardan en este dispositivo y no cuentan aquí.',
    form: 'Forma por nivel',
    formHint: 'Las últimas partidas contra cada nivel, de la más antigua a la más reciente.',
    formRow: (name, wins, draws, losses) =>
      `${name}: ${wins} victorias, ${draws} tablas y ${losses} derrotas en las últimas partidas.`,
    length: 'Jugadas por partida',
    lengthLabel: (count, least, most) =>
      `Las ${count} últimas partidas duraron entre ${least} y ${most} jugadas.`,
    legend: { won: 'Ganada', drawn: 'Tablas', lost: 'Perdida', people: 'A dos personas' },
  },
  dots: {
    flapTurn: 'JUEGA',
    opening: 'Une dos puntos. Quien cierra una caja repite.',
    drew: (mover) => `${mover} trazó una línea.`,
    closed: (mover, boxes) =>
      boxes === 1
        ? `${mover} cierra una caja y repite.`
        : `${mover} cierra ${boxes} cajas y repite.`,
    won: (winner, theirs, others) => `${winner} gana ${theirs} a ${others}.`,
    drawn: 'Tablas.',
    rejected: (reason) =>
      reason === 'line-taken'
        ? 'Línea ya trazada.'
        : reason === 'game-over'
          ? 'La partida terminó.'
          : 'Línea no válida.',
    status: {
      turn: (next) => `Turno de ${next}.`,
      won: (winner) => `Partida terminada. Gana ${winner}.`,
      drawn: 'Partida terminada en tablas.',
    },
    tallyStatus: (x, o) => `Cajas: X ${x}, O ${o}.`,
    board: 'Tablero de puntos',
    line: (orientation, row, col, owner) =>
      (orientation === 'h'
        ? `Línea horizontal, fila ${row}, puntos ${col} y ${col + 1}`
        : `Línea vertical, columna ${col}, puntos ${row} y ${row + 1}`) +
      (owner ? `, de ${owner}` : ', libre'),
    size: 'Tablero',
    sizeName: (boxes) => `${boxes}×${boxes}`,
    confirmSize: 'Cambiar y borrar',
    howToPlay: {
      title: 'Cómo se juega',
      intro: 'Gana quien cierre más cajas.',
      draw: 'En tu turno, une dos puntos vecinos.',
      close: 'Si cierras el cuarto lado de una caja, es tuya y repites.',
      careful: 'Ojo con el tercer lado: regalas la caja.',
      win: 'Sin líneas libres, gana quien tenga más cajas.',
    },
  },
  fleet: {
    flap: {
      water: 'AGUA',
      hit: 'TOCADO',
      sunk: 'HUNDIDO',
      fleet: 'FLOTA',
      fire: 'FUEGO',
      won: 'VICTORIA',
      lost: 'DERROTA',
    },
    placing: 'Toca un barco y su nuevo sitio. Gira, baraja y confirma.',
    waitingFleet: (rival) => `${rival} coloca su flota…`,
    yourTurn: 'Tu turno: dispara.',
    rivalTurn: (rival) => `Dispara ${rival}…`,
    yourMiss: (cell) => `${cell}: agua.`,
    aiming: (cell) => `Apuntas a ${cell}: toca otra vez.`,
    aimingAfterMiss: (rival, missed, cell) => `${rival}: agua en ${missed}. Apuntas a ${cell}.`,
    pending: (cell) => `Disparo a ${cell}…`,
    yourShot: (cell, outcome, ship) =>
      outcome === 'water'
        ? `${cell}: agua.`
        : outcome === 'hit'
          ? `${cell}: tocado. Repites.`
          : `${cell}: ¡${ship} hundido! Repites.`,
    rivalShot: (rival, cell, outcome, ship) =>
      outcome === 'water'
        ? `${rival}: agua en ${cell}. Tu turno.`
        : outcome === 'hit'
          ? `${rival} te toca en ${cell}.`
          : `${rival} hunde tu ${ship}.`,
    won: (rival) => `¡Hundiste la flota de ${rival}!`,
    lost: (rival) => `${rival} hundió tu flota.`,
    rejected: (reason) =>
      reason === 'already-shot'
        ? 'Ya disparaste ahí.'
        : reason === 'game-over'
          ? 'La partida terminó.'
          : reason === 'invalid-fleet'
            ? 'Flota no válida: hay barcos que se tocan.'
            : reason === 'pending'
              ? 'Espera tu último disparo.'
              : reason === 'placing'
                ? 'Falta colocar una flota.'
                : 'Ahora no.',
    problem: (problem) =>
      problem === 'touching'
        ? 'Los barcos no se tocan, ni en diagonal.'
        : problem === 'overlap'
          ? 'Dos barcos en una casilla.'
          : problem === 'out-of-bounds'
            ? 'Se sale del tablero.'
            : 'Faltan barcos.',
    ships: {
      carrier: 'portaaviones',
      battleship: 'acorazado',
      cruiser: 'crucero',
      submarine: 'submarino',
      destroyer: 'destructor',
    },
    rivalFleet: 'Flota rival',
    yourFleet: 'Tu flota',
    afloat: (count) => (count === 1 ? '1 a flote' : `${count} a flote`),
    rivalWaters: 'Aguas enemigas',
    yourWaters: 'Tus aguas',
    cell: (cell, state) =>
      `${cell}, ${
        {
          unknown: 'sin disparar',
          water: 'agua',
          rim: 'zona sin barcos',
          hit: 'tocado',
          sunk: 'hundido',
          pending: 'disparo en camino',
          ship: 'barco',
          shipHit: 'barco tocado',
        }[state]
      }`,
    shipState: (ship, length, hits, sunk) =>
      sunk
        ? `${ship}, ${length} casillas, hundido`
        : `${ship}, ${length} casillas${hits > 0 ? `, ${hits} tocadas` : ''}`,
    fire: 'Disparar',
    lookAtOwn: 'Ver tus aguas',
    lookAtRival: 'Ver aguas enemigas',
    shuffle: 'Al azar',
    rotate: 'Girar',
    confirmFleet: 'Confirmar',
    awaitingRival: 'Confirma cuando entre el rival.',
    selected: (ship) => `${ship[0]?.toUpperCase() ?? ''}${ship.slice(1)} seleccionado`,
    howToPlay: {
      title: 'Cómo se juega',
      intro: 'Gana quien hunda primero la flota rival.',
      place:
        'Coloca barcos de 5, 4, 3, 3 y 2. No se tocan, ni en diagonal: lo rayado está prohibido.',
      fire: 'Toca una casilla enemiga para apuntar y otra vez para disparar.',
      again: 'Si tocas, repites. Con agua, pasa el turno.',
      win: 'Hunde sus cinco barcos antes que él los tuyos.',
    },
  },
  crack: {
    flap: {
      code: 'CÓDIGO',
      guess: 'PRUEBA',
    },
    clue: (seats, coaches) =>
      `${seats === 1 ? '1 asiento' : `${seats} asientos`}, ${
        coaches === 1 ? '1 vagón' : `${coaches} vagones`
      }`,
    setYours: (length) => `Fija tu código: ${length} cifras distintas.`,
    setLocal: (setter, breaker, length) =>
      `${setter} fija el código (${length} cifras distintas). ${breaker}, no mires.`,
    rivalSets: (rival) => `${rival} fija su código…`,
    guessYours: (left) => `Prueba un código: tienes ${left} billetes.`,
    rivalGuesses: (rival, left) => `${rival} prueba códigos: tiene ${left} billetes.`,
    yourClue: (code, clue, left) =>
      `${code}: ${clue}. ${left === 1 ? 'Te queda 1 billete.' : `Te quedan ${left} billetes.`}`,
    theirClue: (who, code, clue, left) =>
      `${who} prueba ${code}: ${clue}. ${left === 1 ? 'Le queda 1 billete.' : `Le quedan ${left}.`}`,
    pending: (code) => `Picando el billete ${code}…`,
    youCracked: (guesses) =>
      guesses === 1 ? '¡Descifrado al primer billete!' : `¡Descifrado en ${guesses} billetes!`,
    youHeld: (rival) => `${rival} no descifró tu código.`,
    youFailed: (code) => `Se acabaron los billetes. El código era ${code}.`,
    theyCracked: (rival, guesses) => `${rival} descifró tu código en ${guesses} billetes.`,
    localCracked: (breaker, guesses) => `${breaker} descifró el código en ${guesses} billetes.`,
    localHeld: (setter, code) => `El código de ${setter} aguantó: era ${code}.`,
    rejected: (reason) =>
      reason === 'already-guessed'
        ? 'Ese código ya lo probaste.'
        : reason === 'invalid-code'
          ? 'Hacen falta cifras distintas en cada asiento.'
          : reason === 'game-over'
            ? 'La partida terminó.'
            : reason === 'pending'
              ? 'Espera a que piquen tu último billete.'
              : reason === 'setting'
                ? 'Aún no hay código.'
                : 'El código ya está fijado.',
    machine: 'Máquina de billetes',
    ticketNumber: (number, limit) =>
      `Billete ${String(number).padStart(2, '0')} / ${String(limit).padStart(2, '0')}`,
    codeTicket: 'Tu código',
    slot: (seat, digit) => `Asiento ${seat}, ${digit ?? 'vacío'}`,
    erase: 'Borrar',
    try: 'Probar',
    set: 'Fijar código',
    roll: 'Billetes probados',
    ticket: (number, code, clue) => `Billete ${number}: ${[...code].join(' ')}, ${clue}`,
    marks: (marks) =>
      marks
        .map(({ digit, mark }) =>
          mark === 'seat'
            ? `${digit} en su asiento`
            : mark === 'coach'
              ? `${digit} en otro asiento`
              : `${digit} fuera`,
        )
        .join(', '),
    emptyRoll: (limit) => `Aún no hay billetes picados. Hay ${limit} para descifrarlo.`,
    yourCode: 'Tu código',
    sealed: 'Código precintado',
    curtain: {
      title: (breaker) => `Turno de ${breaker}`,
      body: (setter) => `${setter} ya fijó el código. Pasa el móvil sin mirarlo.`,
      ready: 'Listo, a descifrar',
    },
    length: 'Cifras del código',
    lengthName: (digits) => `${digits} cifras`,
    confirmLength: 'Empezar con estas cifras',
    howToPlay: {
      title: 'Cómo se juega',
      intro:
        'Uno fija un código de cifras distintas; el otro tiene billetes contados para descifrarlo.',
      set: 'Cada cifra es un pasajero y su posición, su asiento.',
      seat: 'Un agujero redondo: ASIENTO, una cifra acertada en su sitio.',
      coach: 'Una muesca en el canto: VAGÓN, la cifra va en el tren, pero en otro asiento.',
      win: 'Descífralo antes del último billete. Contra la máquina, ella fija el código.',
    },
  },
  games: {
    super3t: 'Super 3T',
    classic: 'Clásico',
    dots: 'Cajas',
    fleet: 'Ship Sink',
    crack: 'Code Crack',
  },
  players: { won: 'Ganadas' },
  chat: {
    open: (unread) => (unread > 0 ? `Chat, ${unread} sin leer` : 'Chat'),
    title: 'Chat',
    close: 'Cerrar',
    empty: 'Aún no hay mensajes.',
    placeholder: 'Mensaje',
    send: 'Enviar',
    left: (count) => (count === 1 ? 'Queda 1 carácter' : `Quedan ${count} caracteres`),
    sending: 'Enviando…',
    refused: (reason) => (reason === 'too-fast' ? 'No enviado: muy seguidos.' : 'No enviado.'),
    retry: 'Reintentar',
    discard: 'Descartar',
    you: 'Tú',
    rival: 'Rival',
    incoming: (text) => `Rival: ${text}`,
  },
  online: {
    title: 'Online',
    room: 'Sala',
    roomState: (note) => (note === null ? 'Sala: todo en orden' : `Sala: ${note}`),
    invite: 'Invitar online',
    inviteHint: 'Una sala privada: comparte su enlace.',
    creating: 'Creando sala…',
    createFailed: 'No se pudo crear la sala.',
    you: 'Tú',
    rival: 'Rival',
    waitingHint: 'Comparte el enlace:',
    link: 'Enlace de la sala',
    share: 'Compartir',
    copy: 'Copiar',
    copied: 'Copiado',
    shareText: (game) => `¿Una partida de ${game}?`,
    connecting: 'Conectando…',
    reconnecting: 'Sin conexión. Reintentando…',
    rivalAway: 'Rival desconectado. Esperando…',
    leave: 'Salir',
    retry: 'Reintentar',
    playHere: 'Jugar aquí',
    left: 'Saliste de la sala.',
    leftHint: 'Tu asiento sigue guardado.',
    rejoin: 'Volver',
    here: 'conectado',
    away: 'sin conexión',
    notYet: 'sin entrar',
    problems: {
      missing: 'Esta sala no existe.',
      full: 'La sala está llena.',
      expired: 'La sala caducó.',
      unreachable: 'Sin conexión con el servidor.',
    },
  },
  focus: { enter: 'Modo foco', exit: 'Salir del modo foco', unread: 'mensajes sin leer' },
  library: {
    open: 'Juegos',
    title: 'Juegos',
    close: 'Cerrar juegos',
    hide: 'Ocultar juegos',
    show: 'Mostrar juegos',
    playing: 'En juego',
    blurbs: {
      super3t: 'Nueve tableros: tu jugada elige el del rival.',
      classic: 'El tres en raya de siempre.',
      dots: 'Une puntos y cierra cajas.',
      fleet: 'Hunde la flota rival.',
      crack: 'Descifra el código del tren rival.',
    },
  },
  account: accountEs,
  rooms: roomsEs,
  launcher: {
    trip: 'Tu próximo viaje',
    play: 'Jugar',
    resume: 'Continuar',
    boardGame: (action, game) => `${action}: ${game}`,
    over: 'Terminada',
    score: (first, second, draws) => `${first}–${second}` + (draws ? ` · ${draws} tablas` : ''),
    departures: 'Próximas salidas',
    otherLang: 'English',
  },
  settings: {
    open: 'Ajustes',
    title: 'Ajustes',
    close: 'Cerrar ajustes',
    mode: '¿Contra quién?',
    modes: { local: 'A dos', computer: 'Máquina' },
    onlineMode: 'Online',
    level: 'Nivel',
    levels: { beginner: 'Principiante', intermediate: 'Intermedio', advanced: 'Avanzado' },
    players: 'Nombres',
    playerName: (index) => `Jugador ${index}`,
    language: 'Idioma',
    motion: 'Animaciones',
    motionSystem: 'Sistema',
    motionFull: 'Completas',
    motionReduced: 'Reducidas',
    autoZoom: 'Abrir el tablero obligado',
    autoZoomHint: 'En móvil, tras cada jugada.',
    hints: 'Ayudas',
    hintsHint: 'Números y destino de tu jugada.',
    design: 'Diseño',
    designs: { departures: 'Salidas', 'departures-contrast': 'Alto contraste' },
    newSeries: 'Nueva serie',
    confirmNewSeries: 'Borrar y empezar',
    confirmModeChange: 'Cambiar y borrar',
    howToPlay: 'Cómo se juega',
    challenges: 'Retos tácticos',
    sections: 'Secciones de ajustes',
    sectionNames: { game: 'Partida', players: 'Jugadores', app: 'Aplicación' },
  },
};
