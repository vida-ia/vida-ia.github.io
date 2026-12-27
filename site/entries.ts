export type Verdict = 'acierto' | 'a-medias' | 'fallo' | 'no-interpretable' | 'exploratorio' | 'en-marcha';

export const VERDICTS: Record<Verdict, { name: string; meaning: string }> = {
  acierto: { name: 'Se cumplió', meaning: 'La predicción principal se cumplió.' },
  'a-medias': { name: 'A medias', meaning: 'Se cumplió solo una parte de lo predicho.' },
  fallo: { name: 'No se cumplió', meaning: 'Salió otra cosa, o los datos no bastan para afirmar lo predicho.' },
  'no-interpretable': { name: 'No interpretable', meaning: 'Falló el control que daba validez a la prueba.' },
  exploratorio: { name: 'Exploratorio', meaning: 'Sin predicción previa: sirve para tener ideas, no para confirmarlas.' },
  'en-marcha': { name: 'En marcha', meaning: 'La predicción ya está escrita; el resultado, todavía no.' },
};

export interface Entry {
  /** Folder of the experiment. */
  id: string;
  question: string;
  prediction: string;
  result: string;
  learned: string;
  verdict: Verdict;
  /** Day of the result, or of the prediction while there is none. */
  date: string;
  /** A hit whose main prediction was that something would not happen or not differ, as a blind measure would also say. */
  absence?: true;
  /** What a later experiment or review changed in the original conclusion. */
  corrected?: string;
}

export interface Series {
  id: string;
  name: string;
  /** Where the series stands, for someone who reads nothing else. */
  story: string[];
  entries: Entry[];
}

export const SERIES: readonly Series[] = [
  {
    id: 'robo', name: 'Cómo nace el robo',
    story: [
      'Lo normal es que nadie nazca sabiendo robar. En algunos mundos, una mutación da con la manera de quitarle energía al vecino y sus descendientes se extienden.',
      'Lo raro no es que robar compense, sino llegar a hacerlo: hay que ver al vecino y atacarlo, y encajar las dos cosas en un programa que ya funciona sin romperlo. Si nacen viendo, los mundos con ladrones pasan de 6 a 38 de cada 80.',
    ],
    entries: [
      {
        id: '000-aceptacion', verdict: 'acierto', date: '2026-12-21',
        question: '¿Hay selección natural en este mundo?',
        prediction: 'Los descendientes de 100.000 ticks de evolución ganarían a su ancestro en al menos 8 de 10 mundos.',
        result: 'Ganaron en 10 de 10 y lo extinguieron en todos.',
        learned: 'La evolución funciona, pero el azar pesa mucho: entre dos grupos idénticos, uno puede acabar con el 96 %. Una sola competición no demuestra nada.',
      },
      {
        id: '001-escasez', verdict: 'acierto', date: '2026-12-21',
        question: 'Si la energía escasea, ¿aparecen más ladrones?',
        prediction: 'Al revés: con escasez habría menos robo.',
        result: 'Hubo cinco veces menos: el 0,06 % de la energía, frente al 0,30 % en los mundos normales.',
        learned: 'La necesidad no hace ladrones. Una explicación posible es que falten vecinos a los que robar.',
      },
      {
        id: '002-ventaja-del-robo', verdict: 'acierto', date: '2026-12-21',
        question: '¿Robar da ventaja, o se extendió por casualidad?',
        prediction: 'Los ladrones ganarían a copias suyas sin el ataque en al menos dos de tres mundos.',
        result: 'Ganaron los 120 enfrentamientos, 40 en cada mundo.',
        learned: 'En esos tres mundos, robar es una adaptación. Eran los tres con más robo, así que no dice nada del resto.',
      },
      {
        id: '003-invasion', verdict: 'acierto', date: '2026-12-22',
        question: '¿Pueden invadir unos pocos ladrones?',
        prediction: 'Sí: un ladrón raro está rodeado de víctimas.',
        result: 'Empezando con el 5 %, atacar ayudó en las seis pruebas. En dos de los tres mundos acabaron siendo mayoría.',
        learned: 'Ser pocos no los frena. Lo difícil parece ser que aparezca la mutación adecuada.',
      },
      {
        id: '004-mas-tiempo', verdict: 'fallo', date: '2026-12-22',
        question: 'Con cinco veces más tiempo, ¿surgen ladrones en más mundos?',
        prediction: 'Habría claramente más mundos con ladrones; esperaba unos 13 de 40.',
        result: 'Pasaron de 3 a 4.',
        learned: 'Me hizo pensar que solo podían surgir al principio. Era una buena idea, y resultó falsa en el 008.',
      },
      {
        id: '005-ventana', verdict: 'a-medias', date: '2026-12-22',
        question: '¿Se cierra con el tiempo la oportunidad de hacerse ladrón?',
        prediction: 'Añadir un ataque ayudaría más a los programas jóvenes que a los viejos, y los ladrones podrían invadir también los mundos viejos.',
        result: 'Lo primero no se vio: 14 de 35 mundos. Lo segundo sí: invadieron los 36.',
        learned: 'Un ataque suelto, puesto al azar, perjudica a cualquier edad.',
        corrected: 'El 006 mostró que esta prueba era poco sensible: un mutante solitario suele perderse por azar aunque tenga ventaja.',
      },
      {
        id: '006-genealogia', verdict: 'exploratorio', date: '2026-12-22',
        question: '¿Cómo surgieron los ladrones que ya existían?',
        prediction: 'No hubo. Reconstruí el árbol familiar de cuatro casos para tener ideas.',
        result: 'En los cuatro, el robo apareció de golpe con una sola mutación, sobre un programa que ya tenía casi todo lo necesario.',
        learned: 'Ver al vecino y atacarlo van juntos. En tres de los cuatro, la vista llegó primero, cuando aún no servía para robar.',
      },
      {
        id: '007-puertas', verdict: 'fallo', date: '2026-12-22',
        question: '¿Cuántos programas están a una mutación de ser ladrones?',
        prediction: 'Más entre los jóvenes que entre los viejos.',
        result: 'Casi ninguno: 0 de 36 mundos jóvenes y 3 de 36 viejos.',
        learned: 'Estar a un paso es raro, y eso encaja con que haya pocos mundos con ladrones. No se ve que empeore con la edad.',
      },
      {
        id: '008-replica-ventana', verdict: 'fallo', date: '2026-12-22',
        question: '¿De verdad solo surgen ladrones al principio?',
        prediction: 'En 80 mundos nuevos surgirían sobre todo en la primera mitad.',
        result: 'Solo surgieron en 3, y los tres después del momento en que creía que era imposible.',
        learned: 'La idea del 004 nació de una racha. Descartada.',
      },
      {
        id: '009-mutacion', verdict: 'fallo', date: '2026-12-22',
        question: 'Si mutan más deprisa, ¿hay más mundos con ladrones?',
        prediction: 'Sí, con cuatro veces más mutación.',
        result: '10 de 80 frente a 6 de 120. Apunta a que sí, pero no basta para afirmarlo.',
        learned: 'No añadí mundos hasta que saliera: eso invalida la prueba. La repetí desde cero en el 010.',
        corrected: 'También conté en cuántos mundos robar era útil. Ese recuento no vale: el 011 mostró que lo medía mal.',
      },
      {
        id: '010-replica-mutacion', verdict: 'fallo', date: '2026-12-22',
        question: 'Con 480 mundos nuevos, ¿se confirma el efecto de la mutación?',
        prediction: 'Sí: más mundos con ladrones si mutan más deprisa.',
        result: '30 de 240 frente a 19 de 240. Tampoco basta.',
        learned: 'Si el efecto existe, es menor de lo que sugería el 009.',
        corrected: 'Como en el 009, el recuento de mundos donde robar era útil no vale.',
      },
      {
        id: '011-duelo-en-su-sitio', verdict: 'acierto', date: '2026-12-22',
        question: '¿Hay robo que no sirve de nada, o lo medía mal?',
        prediction: 'Lo medía mal: en su propia población, robar compensaría en al menos 9 de los 12 mundos dudosos.',
        result: 'Compensó en los 12, y en los otros 30 que también robaban.',
        learned: 'La competición empezaba en un mundo casi vacío, y para robar hacen falta vecinos. El defecto era mío.',
      },
      {
        id: '012-dos-piezas', verdict: 'acierto', date: '2026-12-22',
        question: '¿Robar exige dos piezas a la vez?',
        prediction: 'Atacar viendo ayudaría y atacar a ciegas perjudicaría.',
        result: 'Así fue: ver y atacar mejoró a la copia inútil en 32 de 39 mundos; atacar a ciegas, solo en 3.',
        learned: 'Hay un segundo obstáculo, mayor: insertar piezas al azar rompe un programa que funcionaba.',
      },
      {
        id: '013-vista-de-serie', verdict: 'acierto', date: '2026-12-22',
        question: 'Si nacen viendo al vecino, ¿surgen más ladrones?',
        prediction: 'Muchos más.',
        result: '38 de 80 mundos, frente a 6 de 80.',
        learned: 'Lo que frena a los ladrones es reunir y encajar las piezas, no que robar compense poco.',
      },
      {
        id: '014-quien-se-pierde', verdict: 'a-medias', date: '2026-12-22',
        question: 'Aun naciendo con vista, ¿por qué la mitad de los mundos no tiene ladrones?',
        prediction: 'Porque pierden pronto la vista y porque los primeros ladrones, aun con ventaja, mueren por mala suerte.',
        result: 'Lo primero encaja: a los 10.000 ticks conservaba la vista el 23 %, frente al 61 % en los mundos con ladrones. Lo segundo no: solo se demostró ventaja en 13 de 42.',
        learned: 'Ladrones recién nacidos no faltaron nunca: hubo 1.183, y casi todos se perdieron.',
      },
    ],
  },
  {
    id: 'defensas', name: 'Defenderse sale caro',
    story: [
      'Apartarse del ladrón justo a tiempo protege casi del todo. Escribí a mano un reflejo que lo hace, y funciona.',
      'Con las reglas normales no compensa tenerlo: cada instrucción de más encarece reproducirse. Tampoco vi que la evolución lo encontrara, ni siquiera al quitar ese precio, y regalárselo a poblaciones ya evolucionadas no hizo que se extendiera.',
    ],
    entries: [
      {
        id: '015-defensas', verdict: 'no-interpretable', date: '2026-12-22',
        question: '¿Aprenden a defenderse las víctimas?',
        prediction: 'Quien evolucionó entre ladrones resistiría más.',
        result: 'Resistió más en 28 de 40 parejas, pero falló el control: en demasiados mundos el robo se había apagado solo.',
        learned: 'No cuento como resultado algo que no pasa su propio control, aunque me dé la razón.',
      },
      {
        id: '016-replica-defensas', verdict: 'acierto', date: '2026-12-22',
        question: 'Con un control mejor, ¿se confirma que se defienden?',
        prediction: 'Sí, en la mayoría de las parejas.',
        result: '40 de 60.',
        learned: 'Parecía un éxito. Al revisarlo encontré un fallo en la medida.',
        corrected: 'Contaba como resistentes a poblaciones que simplemente no crecían. Sin ellas, la diferencia deja de estar clara.',
      },
      {
        id: '017-defensas-sin-estancadas', verdict: 'fallo', date: '2026-12-22',
        question: 'Con la medida corregida, ¿se defienden?',
        prediction: 'Sí, en la mayoría de las parejas.',
        result: '57 de 102: no se distingue del azar.',
        learned: 'Si el efecto existe, es pequeño. Dejé de perseguirlo.',
      },
      {
        id: '018-moverse-protege', verdict: 'acierto', date: '2026-12-22',
        question: '¿Moverse protege de los ladrones?',
        prediction: 'Protege apartarse en el momento justo, no moverse más.',
        result: 'Apartarse a tiempo ayudó en 47 de 47 poblaciones. Moverse el doble, pero al azar, no ayudó.',
        learned: 'Las que más se movían resistían mejor, pero no era por moverse mucho. Hizo falta intervenir para verlo.',
      },
      {
        id: '019-precio-de-apartarse', verdict: 'a-medias', date: '2026-12-22',
        question: 'Si apartarse cuesta energía, ¿le compensa a quien lo hace?',
        prediction: 'Con ladrones sí, y sin ellos no.',
        result: 'Sin ladrones no compensó nunca. Con ladrones tampoco: solo en 22 de 64.',
        learned: 'Apartarse de cualquier vecino es demasiado caro.',
      },
      {
        id: '020-reconocer-ladrones', verdict: 'acierto', date: '2026-12-22',
        question: '¿Y si solo se apartan de los ladrones?',
        prediction: 'Entonces compensaría.',
        result: 'Compensó en 72 de 73 poblaciones, al mismo precio.',
        learned: 'Lo caro eran las falsas alarmas.',
      },
      {
        id: '021-tras-el-mordisco', verdict: 'acierto', date: '2026-12-22',
        question: '¿Basta con apartarse después del primer mordisco?',
        prediction: 'Sí, aunque el primer daño ya esté hecho.',
        result: 'Compensó en 65 de 67.',
        learned: 'No hace falta reconocer a nadie: perder energía de golpe ya avisa.',
      },
      {
        id: '022-reflejo', verdict: 'acierto', date: '2026-12-22',
        question: '¿Puede hacerlo el propio programa, con un reflejo?',
        prediction: 'Sí: huir ganaría a una copia que paga lo mismo y se queda quieta.',
        result: 'Ganó en 60 de 60.',
        learned: 'El reflejo funciona dentro de las reglas del mundo, sin ayuda externa.',
        corrected: 'Escribí que tenerlo salía a cuenta, y no lo había probado: los dos rivales ya cargaban con él. El 026 mostró que no compensa.',
      },
      {
        id: '023-reflejo-evolucionado', verdict: 'acierto', date: '2026-12-22', absence: true,
        question: '¿Ha encontrado la evolución ese reflejo por su cuenta?',
        prediction: 'No.',
        result: 'Reaccionó 1 de 140 poblaciones con robo, y ni siquiera esa parece un reflejo.',
        learned: 'Faltaba saber si no lo encuentra o si no le conviene.',
      },
      {
        id: '024-fin-del-robo', verdict: 'no-interpretable', date: '2026-12-22',
        question: 'Si todos nacen con el reflejo, ¿se acaba el robo?',
        prediction: 'Habría menos robo al final.',
        result: 'Hubo menos en 29 de 50 mundos, pero en los de control el robo también se había apagado.',
        learned: 'Sin robo en el control no hay nada que comparar. Parecía caer antes, y eso miré en el 025.',
      },
      {
        id: '025-robo-temprano', verdict: 'acierto', date: '2026-12-22',
        question: '¿Cae antes el robo si nacen con el reflejo?',
        prediction: 'Sí.',
        result: 'Hubo menos en 64 de 80 mundos, y la mitad en el mundo típico: 2,0 % frente a 4,1 %.',
        learned: 'Un solo byte distinto cambia el mundo entero, al menos al principio.',
      },
      {
        id: '026-precio-del-reflejo', verdict: 'acierto', date: '2026-12-22',
        question: '¿Cuánto cuesta llevar el reflejo?',
        prediction: 'Más de lo que protege: perdería contra un ladrón corriente.',
        result: 'Perdió 60 de 60. Once instrucciones inútiles pierden igual.',
        learned: 'El problema no es el reflejo, es su longitud: un programa más largo cuesta más de copiar.',
      },
      {
        id: '027-reflejo-corto', verdict: 'acierto', date: '2026-12-22',
        question: '¿Compensa un reflejo más corto?',
        prediction: 'Tampoco, ni con 5 instrucciones en vez de 11.',
        result: 'Ganó 1 de 60.',
        learned: 'Una sola instrucción inútil ya es una desventaja clara.',
      },
      {
        id: '028-longitud-gratis', verdict: 'acierto', date: '2026-12-22',
        question: '¿Y si alargar el programa fuera gratis?',
        prediction: 'Los reflejos pasarían a ganar.',
        result: 'Ganaron en 62 y 64 de 80, y solo cuando había robo.',
        learned: 'Era el precio de la longitud lo que impedía que defenderse compensara.',
      },
      {
        id: '029-evolucion-sin-precio', verdict: 'acierto', date: '2026-12-22', absence: true,
        question: 'Sin ese precio, ¿encuentra la evolución el reflejo?',
        prediction: 'No: que algo compense no basta para encontrarlo.',
        result: 'Reaccionaron 2 de 60 poblaciones, y ninguna tiene un reflejo de verdad.',
        learned: 'Acerté, pero la prueba no era la que creía.',
        corrected: 'La longitud no era gratis del todo: quedaba un coste a partir de 33 instrucciones. El 030 lo repite sin él.',
      },
      {
        id: '030-sin-escalon', verdict: 'acierto', date: '2026-12-22', absence: true,
        question: '¿Y con la longitud gratis de verdad?',
        prediction: 'Los programas crecerían, pero el reflejo seguiría sin aparecer.',
        result: 'Crecieron en 35 de 60 mundos, y no reaccionó ninguno.',
        learned: 'Sitio tienen. No lo ocupan con una defensa.',
      },
      {
        id: '031-siembra', verdict: 'no-interpretable', date: '2026-12-22',
        question: 'Si se les regala el reflejo, ¿se extiende?',
        prediction: 'No en las poblaciones ya evolucionadas.',
        result: 'La prueba no detectó ventaja ni donde yo esperaba verla.',
        learned: 'Había probado con muy pocos mundos en el ensayo previo. Lo repetí con más.',
      },
      {
        id: '032-siembra-con-potencia', verdict: 'acierto', date: '2026-12-22',
        question: 'Con una prueba más potente, ¿se extiende el reflejo regalado?',
        prediction: 'No, aunque huir proteja.',
        result: 'Perdió contra el programa original en 50 de 69 poblaciones.',
        learned: 'El mismo bloque sí compensa en el ancestro. No sé por qué.',
        corrected: 'Fui demasiado lejos: en 32 de las 69 lo había colocado donde no hacía nada. El 033 lo corrige.',
      },
      {
        id: '033-reflejo-que-actua', verdict: 'fallo', date: '2026-12-22',
        question: '¿Compensa si se coloca donde sí actúa?',
        prediction: 'Tampoco: ganaría el programa original.',
        result: 'El reflejo ganó en 35 de 85. No se distingue si compensa o no.',
        learned: 'Huir protege también a los evolucionados, pero les sirve menos que al ancestro. Aquí cerré la serie.',
      },
    ],
  },
  {
    id: 'zonas', name: 'Un mundo, dos formas de comer',
    story: [
      'La misma energía puede llegar en migajas constantes o en banquetes escasos. Criadas aparte, las poblaciones se especializan mucho en lo suyo.',
      'Juntas y con paso libre, lo normal es que no se separen. En uno de cada seis mundos sí conviven dos poblaciones, cada una mejor en su lado. Con una barrera que casi no deja cruzar ocurre en cerca de la mitad, y al quitarla la mayor parte se deshace, en siete de cada diez casos porque una población acaba ocupando los dos lados.',
    ],
    entries: [
      {
        id: '034-migajas-y-banquetes', verdict: 'a-medias', date: '2026-12-22',
        question: '¿Piden conductas distintas las migajas y los banquetes?',
        prediction: 'Cada población sería relativamente mejor con su comida, y ganaría en su casa.',
        result: 'Lo primero, en 35 de 39 parejas. Lo segundo, en 27 de 40, que se queda por debajo de lo exigido.',
        learned: 'Se adaptan a cómo llega la comida. A veces, además, una población resulta mejor en todo.',
      },
      {
        id: '035-zonas-juntas', verdict: 'acierto', date: '2026-12-22', absence: true,
        question: 'Con las dos zonas juntas y paso libre, ¿se especializan?',
        prediction: 'No: el ir y venir las igualaría.',
        result: 'En el mundo típico no hay diferencia entre los dos lados.',
        learned: 'Pero en 13 de 80 mundos la diferencia era enorme. Lo vi después de tener los datos, así que era una pista, no un resultado.',
      },
      {
        id: '036-especialistas-a-veces', verdict: 'acierto', date: '2026-12-22',
        question: '¿Se separan de verdad algunos mundos?',
        prediction: 'Sí, más que en mundos con la misma comida en los dos lados.',
        result: '16 de 100, frente a 3 de 100.',
        learned: 'La pista era buena: uno de cada seis mundos mantiene dos especialistas sin nada que los separe.',
      },
      {
        id: '037-quien-vive-mezclado', verdict: 'fallo', date: '2026-12-22',
        question: '¿Pagan algo los que viven en los dos sitios?',
        prediction: 'Perderían contra los especialistas de cada lugar.',
        result: 'Empataron: 20 y 22 de 40.',
        learned: 'Un control avisó de que jugaban con ventaja: venían de un mundo el doble de grande. De ahí el 038.',
      },
      {
        id: '038-mismo-tamano', verdict: 'a-medias', date: '2026-12-22',
        question: 'Contra especialistas de mundos igual de grandes, ¿pagan algo?',
        prediction: 'Perderían en los dos sitios.',
        result: 'Perdieron entre banquetes, donde ganaron 28 de 80. Entre migajas no se demuestra: 33 de 80.',
        learned: 'Son buenos en todo sin ser los mejores. El coste es pequeño: a los especialistas del otro lado les ganan cuatro de cada cinco veces.',
      },
      {
        id: '039-dura-la-separacion', verdict: 'acierto', date: '2026-12-22',
        question: '¿Dura la separación?',
        prediction: 'Seguiría en los mundos ya separados más que en el resto.',
        result: 'Seguía en 15 de 29, frente a 2 de 29.',
        learned: 'Dura, pero no es definitiva: casi la mitad la pierde, y algún mundo se separa tarde.',
      },
      {
        id: '040-barrera', verdict: 'a-medias', date: '2026-12-22',
        question: '¿Es el ir y venir lo que impide que se separen?',
        prediction: 'Con una barrera se separarían más mundos, tanto si pasa 1 de cada 10 intentos como 1 de cada 100.',
        result: 'Con 1 de cada 100 se separaron 23 de 50, frente a 29 de 180 con paso libre. Con 1 de cada 10 no se demuestra.',
        learned: 'Cruzar menos ayuda, pero no lo explica todo: más de la mitad de los mundos sigue sin separarse.',
      },
      {
        id: '041-abrir-la-barrera', verdict: 'a-medias', date: '2026-12-23',
        question: 'Si se quita la barrera, ¿siguen siendo dos?',
        prediction: 'Quedaría huella, aunque el contacto borraría una parte.',
        result: 'De 102 mundos separados quedaron 37. La huella no se demuestra.',
        learned: 'El contacto deshace casi toda la separación. La que hizo la barrera no parece más frágil que la que surge sola.',
      },
      {
        id: '042-quien-se-queda', verdict: 'acierto', date: '2026-12-23',
        question: 'Cuando la separación se pierde, ¿una población echa a la otra?',
        prediction: 'Sí: habrá más sustitución en los mundos que la pierden que en los que la conservan.',
        result: 'Una sustituyó a la otra en 46 de los 65 mundos que la pierden y en 8 de los 37 que la conservan.',
        learned: 'Entre poblaciones que nunca se separaron pasa casi igual. Que una se quede con todo es lo normal; lo raro es que aguanten las dos.',
      },
      {
        id: '043-ganar-en-casa', verdict: 'acierto', date: '2026-12-23',
        question: '¿Se podía saber de antemano dónde aguantarían las dos?',
        prediction: 'Sí: donde cada población ganaba en su casa.',
        result: 'Las dos aguantan más donde la que peor se defiende gana en casa por mucho. También se relaciona con quién se queda.',
        learned: 'Ganar en casa no basta: en 99 de 102 mundos ganaban las dos, y 52 acabaron con una sola.',
        corrected: 'El 044 lo repitió con mundos nuevos. Se confirma dónde aguantan las dos, pero no quién se queda.',
      },
      {
        id: '044-dos-futuros', verdict: 'a-medias', date: '2026-12-23',
        question: 'Si el mismo mundo vive dos futuros, ¿acaba igual?',
        prediction: 'Más a menudo de lo que daría el azar, pero muchos acabarán distinto.',
        result: 'Los dos futuros acabaron igual en 78 de 114 mundos. Por azar habrían sido unos 59.',
        learned: 'El punto de partida influye, pero no decide. De las dos relaciones del 043, con mundos nuevos solo se repite una.',
      },
    ],
  },
  {
    id: 'techo', name: '¿Hasta dónde se mejora?',
    story: [
      'Con bacterias, la evolución en el laboratorio sigue dando mejoras tras decenas de miles de generaciones, cada vez más pequeñas. Quiero saber si aquí también, o si estos programas llegan a un techo.',
      'Hasta ahora siguen mejorando, cada vez más despacio. Pero no en todo: en un mundo lleno ganan casi siempre a sus antepasados, y en uno vacío algunos empiezan mucho peor.',
      'La capacidad de ocupar terreno vacío se estropea cuando no hace falta. Si de vez en cuando muere la mitad, no se pierde: mejora, y sin que se vea un precio. Da casi igual que mueran en bloque o repartidos.',
    ],
    entries: [
      {
        id: '045-tiene-techo', verdict: 'a-medias', date: '2026-12-24',
        question: '¿Siguen mejorando siempre, o llega un momento en que ya no?',
        prediction: 'Siguen mejorando, pero cada vez más despacio.',
        result: 'Al final las mejoras son pequeñas y no se demuestran. En 20 de 90 mundos, los descendientes pierden con claridad contra sus antepasados.',
        learned: 'O mejoran solo frente a sus contemporáneos, o mi duelo no se parece al mundo en que evolucionaron.',
        corrected: 'Era el duelo: el 046 lo repite en un mundo lleno y casi todos los descendientes ganan.',
      },
      {
        id: '046-mundo-lleno', verdict: 'acierto', date: '2026-12-24',
        question: '¿Pierden también en un mundo lleno, como el suyo?',
        prediction: 'No: en condiciones parecidas a las suyas ganarían más descendientes.',
        result: 'Los descendientes ganan en 89 de 90 mundos. Antes ganaban en 63.',
        learned: 'Se adaptan a vivir apretados, y algunos lo pagan en un mundo vacío. Mi duelo del 045 medía sobre todo quién coloniza mejor.',
        corrected: 'No es un precio general: el 048 mostró que con poca gente unos descendientes empiezan mejor y otros mucho peor, casi mitad y mitad.',
      },
      {
        id: '047-cuatro-veces-mas', verdict: 'acierto', date: '2026-12-24',
        question: 'Con cuatro veces más tiempo, ¿se para la mejora?',
        prediction: 'No: seguirían mejorando, aunque cada vez menos.',
        result: 'La población de 1.600.000 ticks gana a la de 400.000 en 42 de 60 mundos. El primer tramo mejora más que el último en 44.',
        learned: 'No se ve un techo en este plazo. La mejora sigue, cada vez más despacio, y el compromiso entre colonizar y competir se repite en mundos nuevos.',
        corrected: 'La mejora se mantiene. El compromiso no: el 048 refutó esa explicación.',
      },
      {
        id: '048-que-cambia-al-ganador', verdict: 'fallo', date: '2026-12-24',
        question: '¿Qué parte del mundo lleno cambia al ganador?',
        prediction: 'Las tres: empezar con mucha gente, sin comida repartida y con más tiempo favorecería a los descendientes.',
        result: 'Solo el tiempo: favorece a los descendientes en 146 de 148 mundos. Empezar con mucha gente, en 82 de 148, y la comida apenas cuenta.',
        learned: 'Mi explicación era falsa: no pagan un precio general por adaptarse a un mundo lleno. En algunos mundos los descendientes colonizan mucho peor y en otros mejor.',
      },
      {
        id: '049-colonizar-va-por-libre', verdict: 'acierto', date: '2026-12-24',
        question: '¿Colonizar cambia a su aire mientras competir mejora?',
        prediction: 'Sí: competir mejoraría en muchos más mundos que colonizar.',
        result: 'Competir mejora en 55 de 60 mundos y colonizar en 30. Donde solo mejora una, siempre es competir: 25 de 25.',
        learned: 'Mejoran en lo que su mundo les pide. Lo que no usan puede perderse: en 26 mundos la capacidad de colonizar cae a la mitad o menos.',
      },
      {
        id: '050-desastres', verdict: 'a-medias', date: '2026-12-24',
        question: 'Si hay que volver a colonizar, ¿se conserva esa capacidad?, ¿y a qué precio?',
        prediction: 'Se conservaría con desastres periódicos, y a cambio competirían peor en un mundo lleno.',
        result: 'Lo primero, sí: con desastres colonizan mejor en 72 de 90 mundos. El precio no se ve: en un mundo lleno los de vida tranquila ganan 41 de 90.',
        learned: 'Lo que no se usa se estropea, y lo que se usa mejora sin un precio visible. Falta saber si lo consigue el terreno vacío o las muertes.',
      },
      {
        id: '051-muertes-repartidas', verdict: 'a-medias', date: '2026-12-24',
        question: '¿Hace falta terreno vacío, o basta con que mueran muchos?',
        prediction: 'Con las mismas muertes repartidas por todo el tablero también colonizarían mejor que en un mundo tranquilo, pero menos que con media tierra vacía.',
        result: 'Lo primero, sí: 59 de 90 mundos. Lo segundo, no: vaciar media tierra gana en 53 de 90, y una diferencia grande queda descartada.',
        learned: 'Bastan las muertes. Y una sorpresa: donde mueren muchos al azar también acaban compitiendo mejor en un mundo lleno, en 64 de 90. El 052 lo prueba con mundos nuevos y no lo confirma.',
      },
      {
        id: '052-solo-nacen-mas', verdict: 'fallo', date: '2026-12-25',
        question: '¿Mejoran solo porque nacen más?',
        prediction: 'Con el mismo tiempo, las poblaciones que sufren muertes al azar volverían a ganar en un mundo lleno. Con el mismo número de nacimientos, la ventaja desaparecería.',
        result: 'Con el mismo tiempo ganan en 55 de 89 mundos, y no llega al umbral que había fijado. Sin esa ventaja confirmada, la segunda parte no se puede interpretar.',
        learned: 'La sorpresa del 051 no se confirma, aunque tampoco queda descartada. Lo que sí se repite es que colonizan mejor: 65 de 89.',
      },
    ],
  },
  {
    id: 'mezcla', name: 'Tener dos padres',
    story: [
      'Aquí cada cría hereda de un solo padre. Si dos mejoras aparecen en familias distintas, no pueden juntarse. Quiero saber qué pasa si una cría puede llevarse un trozo del programa de un vecino.',
      'Mezclarse con los vecinos da casi igual. Mezclarse con cualquiera es un desastre: casi todos viven, pero casi nadie se reproduce.',
      'La culpa no es de la mezcla, sino de quién puede ser pareja. Si solo prestan los que crían, los nacimientos se recuperan, aunque tener un solo padre sigue siendo mejor.',
      'La mezcla estropea algún programa de vez en cuando, el trozo roto se contagia y los estériles no mueren nunca. Si todos pueden morir por accidente, la esterilidad casi desaparece.',
      'Ni así compensa: un solo padre sigue compitiendo mejor. Tampoco en un mundo donde la comida cambia cada cierto tiempo, que es donde se supone que tener dos padres ayuda: quien se mezcla se adapta más despacio. Si solo se mezcla una de cada diez crías, el coste desaparece, pero sin ganar nada a cambio. Ni siquiera cuando junto a dos poblaciones que han mejorado por separado.',
    ],
    entries: [
      {
        id: '053-mezclar', verdict: 'fallo', date: '2026-12-25',
        question: '¿Mejoran más deprisa si heredan de dos?',
        prediction: 'Con el mismo tiempo, las poblaciones que se mezclan ganarían a las de un solo padre en más de la mitad de los mundos.',
        result: 'Ganan en 33 de 90 mundos: compiten peor que las de un solo padre. A mitad de camino no había diferencia.',
        learned: 'Mezclar a ciegas parece estropear más de lo que junta. Es un solo resultado y contra lo que esperaba, así que lo repito.',
        corrected: 'No se repite: en los 120 mundos nuevos del 054, mezclarse con los vecinos da casi igual.',
      },
      {
        id: '054-mezclar-lejos', verdict: 'a-medias', date: '2026-12-25',
        question: '¿Y si cualquiera puede mezclarse con cualquiera?',
        prediction: 'Las poblaciones de un solo padre volverían a ganar a las que se mezclan con sus vecinos, y también a las que se mezclan con cualquiera.',
        result: 'Con los vecinos, no: ganan en 59 de 120 mundos, un empate. Con cualquiera, sí: solo ganan en 1 de 120 y nacen veinte veces menos crías.',
        learned: 'El resultado del 053 era, muy probablemente, azar. Y mezclarse con cualquiera deja poblaciones que viven pero apenas crían. Quizá porque prestar un trozo de programa es gratis y tener crías no.',
      },
      {
        id: '055-padres-que-crian', verdict: 'acierto', date: '2026-12-25',
        question: '¿Se aprovechan los que no crían?',
        prediction: 'Si solo puede ser pareja quien cría, nacerían más que cuando puede serlo cualquiera. Aun así, las poblaciones de un solo padre competirían mejor.',
        result: 'Nacen más en 90 de 90 mundos: tantas crías como con un solo padre, en lugar de 25 veces menos. Las de un solo padre compiten mejor en 58 de 90.',
        learned: 'La misma mezcla da una población fértil o una casi estéril según quién pueda prestar su programa. Falta ver a un estéril invadir una población fértil.',
        corrected: 'El 056 no vio invadir a los estériles y puso en duda la explicación. El 057 los cuenta por lo que hacen, y ahí sí se extienden: la idea se recupera en parte.',
      },
      {
        id: '056-invasion-esteril', verdict: 'a-medias', date: '2026-12-25',
        question: '¿Puede un estéril invadir una población fértil?',
        prediction: 'Si cualquiera puede ser pareja, un 10 % de estériles iría a más, y crecería más que si solo prestan los que crían.',
        result: 'Lo primero, no: van a más solo en 33 de 90 mundos. Lo segundo, sí: acaban siendo más que con la otra regla en 69 de 85.',
        learned: 'Poder prestar sin criar los mantiene vivos, pero no los hace invadir. Mi explicación del 055 se queda corta: debe de haber otra esterilidad que no estoy contando.',
        corrected: 'La había. Aquí solo contaba a los que no tienen la instrucción de reproducirse. El 057 cuenta a todos los que no crían, y esos sí se extienden.',
      },
      {
        id: '057-de-donde-salen', verdict: 'acierto', date: '2026-12-25',
        question: '¿De dónde salen los estériles?',
        prediction: 'Empezando solo con programas fértiles, una pareja estéril daría más crías estériles que una fértil, y la mayoría de las crías estériles vendría de una pareja estéril.',
        result: 'Las dos cosas. Con pareja estéril salen más crías estériles en 77 de 78 mundos (35 % frente a 0,6 %), y la mayoría viene de una pareja así en 60 de 78.',
        learned: 'Mezclar programas que funcionan casi nunca los rompe, pero la esterilidad se contagia: de cero pasa al 29 % de la población. Mi prueba falla con los que solo crían si tienen vecinos.',
      },
      {
        id: '058-parejas-al-azar', verdict: 'a-medias', date: '2026-12-25',
        question: '¿Se contagia la esterilidad, o solo coincide?',
        prediction: 'La misma madre tendría más crías estériles con una pareja estéril elegida al azar que con una fértil, también cuando las dos cambian su programa por igual.',
        result: 'Se cumple en los 64 mundos válidos: 34 % de crías estériles frente a 0,3 %. Pero había exigido 75 mundos válidos y no llegué, en parte por un criterio mal escrito.',
        learned: 'Se contagia: el trozo prestado lleva lo que está roto. En los 84 mundos donde se pudo medir pasa lo mismo.',
      },
      {
        id: '059-aguantar-la-mezcla', verdict: 'a-medias', date: '2026-12-25',
        question: '¿Aprenden a aguantar la mezcla?',
        prediction: 'Los programas que evolucionaron mezclándose tendrían más crías fértiles al mezclarse con un extraño, pero menos cuando se les cambia una instrucción al azar.',
        result: 'Lo primero, sí: más crías fértiles con un extraño en 65 de 90 mundos (60 % frente a 49 %). Lo segundo, no: con una mutación salen iguales.',
        learned: 'Mezclarse enseña a aguantar la mezcla, y solo eso. No los hace más resistentes a los cambios al azar.',
      },
      {
        id: '060-morir-al-azar', verdict: 'acierto', date: '2026-12-25',
        question: '¿Se cura la esterilidad si nadie vive para siempre?',
        prediction: 'Con una muerte al azar igual para todos, los estériles acabarían siendo menos que sin ella, y no llegarían al 5 % de la población.',
        result: 'Se cura en 83 de 84 mundos. Sin accidentes, los estériles llegan al 47 % de la población; con muchos, casi siempre a cero. Seis poblaciones no aguantaron tantos accidentes.',
        learned: 'El contagio solo se mantiene porque aquí nadie muere de viejo. Con eso se entiende por qué se hundían los nacimientos en el 054.',
      },
      {
        id: '061-dos-padres-con-accidentes', verdict: 'acierto', date: '2026-12-25',
        question: 'Si todos pueden morir por accidente, ¿sigue siendo mejor tener un solo padre?',
        prediction: 'Con accidentes, los nacimientos ya no se hundirían al mezclarse con cualquiera. Aun así, las poblaciones de un solo padre competirían mejor.',
        result: 'Mezclándose nacen casi las mismas crías (0,90 veces, frente a 0,05 sin accidentes). Pero un solo padre gana en 62 de 90 mundos.',
        learned: 'Los accidentes curan la esterilidad, no el coste de mezclarse. Queda una desventaja menor que todavía no sé explicar.',
      },
      {
        id: '062-un-mundo-que-cambia', verdict: 'a-medias', date: '2026-12-25',
        question: 'Si el mundo cambia, ¿compensa tener dos padres?',
        prediction: 'Cuando la forma de repartir la comida cambia cada cierto tiempo, a la mezcla le iría mejor que en un mundo quieto. Aun así, las poblaciones de un solo padre seguirían ganando.',
        result: 'Lo segundo, sí: la mezcla gana en 16 mundos y pierde en 39, con 33 empates. Lo primero, no: no le va mejor que en el mundo quieto, y una diferencia grande queda descartada.',
        learned: 'Este cambio no paga el coste de tener dos padres. Una pista: la mezcla pierde sobre todo con la comida del momento, como si se adaptara más despacio.',
      },
      {
        id: '063-quien-se-adapta-antes', verdict: 'acierto', date: '2026-12-26',
        question: '¿Se adapta más despacio quien tiene dos padres?',
        prediction: 'Un tiempo después de cambiar la comida, un solo padre ganaría a la mezcla. Y la mezcla tardaría más en superar a su propia población de antes del cambio.',
        result: 'Las dos cosas. La mezcla solo gana en 34 de 149 mundos, y tarda más en adaptarse en 95 de 146: 10.000 ticks frente a 4.000 en el mundo típico.',
        learned: 'Aquí tener dos padres frena la adaptación, al revés de lo que se suele proponer. Sospecho que la mezcla deshace las mejoras antes de que se extiendan.',
      },
      {
        id: '064-de-vez-en-cuando', verdict: 'acierto', date: '2026-12-26',
        question: '¿Y si solo se mezclan de vez en cuando?',
        prediction: 'Mezclando una de cada diez crías se adaptarían antes que mezclándolas todas. Contra un solo padre no habría diferencia: sin el coste, pero sin ventaja.',
        result: 'Las dos cosas. Mezclarse siempre retrasa la adaptación en 107 de 139 mundos: 16.500 ticks frente a 4.500 en el típico. Y mezclarse a veces empata con un solo padre: 79 de 146.',
        learned: 'El coste venía de mezclarse demasiado. Pero quitarlo solo deja un empate: todavía no he visto ninguna ventaja en tener dos padres.',
      },
      {
        id: '065-juntar-dos-mejoras', verdict: 'fallo', date: '2026-12-26',
        question: '¿Puede la mezcla juntar dos mejoras?',
        prediction: 'Si dos poblaciones hermanas mejoran por separado y luego se juntan, ganaría quien se mezcla a veces. Y le iría mejor que cuando solo hay una hermana.',
        result: 'Ninguna de las dos. Con dos hermanas la mezcla gana en 82 de 150 mundos, un empate, y no le va mejor que con una sola. Una diferencia grande queda descartada.',
        learned: 'Ni poniéndoselo fácil junta las mejoras. Las hermanas conservan el esqueleto del programa, pero ya no los detalles, y cuatro de cada diez crías mezcladas salen estériles.',
      },
      {
        id: '066-la-bola-de-nieve', verdict: 'a-medias', date: '2026-12-27',
        question: '¿Cuánto tardan dos hermanas en dejar de entenderse?',
        prediction: 'Tras 40.000 ticks separadas, las crías entre dos poblaciones hermanas serían menos fértiles que las de una misma. Y se llegaría ahí a ritmo constante, no cada vez más deprisa.',
        result: 'Lo primero, sí: son menos fértiles en 136 de 149 mundos. Lo segundo queda sin decidir: no se aceleran, pero quizá se frenan (62 de 150 mundos), y no puedo afirmar que el ritmo sea constante.',
        learned: 'Se separan poco a poco, sin un momento en el que se rompa todo. La teoría clásica habla de una bola de nieve, y con mi medida no se ve.',
      },
    ],
  },
];
