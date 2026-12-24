                                                                                         

                                        

/**
 * What the viewer can run: a world from its founders, one with two zones, or a recorded population of
 * experiment 016 against thieves.
 */
                     
                                                     
                                   
                                                    

                        
               
               
                
 

/** When the thieves arrive and when experiment 016 counts who is left. */
export const ARRIVAL = 2_000;
export const COUNT = 3_000;

export const SIDE_NAMES                       = {
  theft: 'Evolucionó entre ladrones',
  harmless: 'Evolucionó sin robo',
};

/** West to east. */
export const ZONE_NAMES = ['Migajas', 'Banquetes']         ;

export const FOUNDER_NAMES                          = {
  ancestor: 'Ancestro original',
  plain: 'Sin vista',
  sighted: 'Con vista, sin ataque',
  armed: 'Con vista y ataque',
  skittish: 'Ataca y huye si la muerden',
  frozen: 'Ataca y no huye',
};

export const SCENES                   = [
  {
    name: 'Nace el robo', open: { kind: 'world', seed: 13006, founder: 'sighted' },
    note: 'Ven a sus vecinos, pero nadie sabe atacar. Antes del tick 20.000 el robo ya se ha extendido.',
  },
  {
    name: 'Mundo sin robo', open: { kind: 'world', seed: 14004, founder: 'plain' },
    note: 'Ni ven ni atacan. En 100.000 ticks el robo apenas aparece.',
  },
  {
    name: 'Ladrones desde el inicio', open: { kind: 'world', seed: 15001, founder: 'armed' },
    note: 'Todos nacen sabiendo ver y atacar.',
  },
  {
    name: 'Ladrones que huyen', open: { kind: 'world', seed: 24001, founder: 'skittish' },
    note: 'Todos atacan, pero se apartan si pierden energía de golpe. Compara con "Ataca y no huye" y la misma semilla, 24.001, en "Otra semilla…".',
  },
  {
    name: 'Migajas y banquetes', open: { kind: 'zones', seed: 36013 },
    note: 'Las dos mitades reciben la misma energía. Al oeste cae poco a poco; al este, en paquetes diez veces mayores y diez veces menos frecuentes. Se puede cruzar por el centro y por los bordes del mapa, que se tocan. Aun así, en el tick 100.000 viven aquí dos poblaciones distintas, cada una mejor en su lado. Pasa en uno de cada seis mundos.',
  },
  {
    name: 'Víctimas con pasado de robo', open: { kind: 'challenge', pair: 16026, side: 'theft' },
    note: 'Descienden de un mundo de ladrones y ya no pueden atacar. En el tick 2.000 llegan los ladrones. Es una pareja elegida porque la diferencia es grande: el experimento 017 no confirmó que ese pasado proteja.',
  },
  {
    name: 'Víctimas sin pasado de robo', open: { kind: 'challenge', pair: 16026, side: 'harmless' },
    note: 'La otra mitad de la pareja: evolucionó sin que robar sirviera. En el tick 2.000 llegan los mismos ladrones.',
  },
];

/** Digits, with optional Spanish thousands separators; null when the text is not a whole number up to max. */
function parseWhole(text        , max        )                {
  const clean = text.trim();
  if (!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(clean)) return null;
  const value = Number(clean.replaceAll('.', ''));
  return value <= max ? value : null;
}

export const MAX_SEED = 2 ** 32 - 1;
export const MAX_TICK = 10_000_000;

export const parseSeed = (text        ) => parseWhole(text, MAX_SEED);
export const parseTick = (text        ) => parseWhole(text, MAX_TICK);

export function parsePair(text        )                {
  const pair = parseWhole(text, 16_060);
  return pair !== null && pair >= 16_001 ? pair : null;
}
