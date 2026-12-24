# Mundo con zonas: diseño

Estado: aprobada por la persona responsable el 2026-12-22.

## Intención

Hasta ahora todo el mundo es igual en todas partes, así que solo hay una forma de vivir mejor. La pregunta es si, cuando hay dos sitios distintos, los organismos **se especializan**: si acaba habiendo dos linajes, cada uno mejor en su zona.

Sirve además para el visor: sería la primera vez que se ven dos paisajes a la vez.

## Objetivos

1. Un mundo con dos zonas que se diferencien en cómo llega la comida.
2. Medir la especialización por lo que hacen los organismos al cambiarlos de zona, no por sus genes.
3. Separar dos preguntas: si las zonas piden conductas distintas, y si eso se mantiene cuando se puede cruzar de una a otra.
4. Que los experimentos 000 a 033 sigan dando exactamente lo mismo.

**Fuera de esta versión:** más de dos zonas, zonas que cambian con el tiempo, muros, una instrucción para saber en qué zona se está, y tipos de comida que exijan una digestión distinta.

**Sería un fracaso:** programar la especialización a mano, o cambiar las zonas hasta que aparezca y presentarlo como hallazgo.

## Qué distingue las zonas

| Enfoque | A favor | En contra |
|---|---|---|
| **Misma energía, distinto reparto (elegido)** | Puede pedir conductas distintas: recorrer mucho o aprovechar lo que se encuentra | No hay garantía de que las pida; se comprueba primero |
| Más comida en una mitad que en la otra | Lo más simple | Quizá solo cambie cuántos caben, no cómo conviene vivir |
| Dos comidas y dos digestiones | Especialización casi segura | La estaría escribiendo yo |

- **Migajas:** paquetes de 10, como hasta ahora.
- **Banquetes:** paquetes de 100, diez veces menos frecuentes. Un bocado coge como mucho 50, así que hacen falta al menos dos para acabarlo.

Las dos zonas reciben 2.000 de energía por tick cada una, la misma cantidad por celda que en `baseline`.

**El máximo por celda sube de 100 a 1.000 en todos estos mundos.** Con 100, parte de cada banquete se pierde al caer sobre restos, y esa zona sería también más pobre.

### Comprobado antes de escribir esto

Pruebas sueltas para ver si la idea es viable, no experimentos: el ancestro, 20.000 ticks.

- **Más comida en una mitad** (128 × 128, 2 semillas por caso): con el 80 % de la energía a un lado, la población se reparte 76/24 y 77/23. Es lo esperable si solo cambia cuántos caben, aunque no lo demuestra.
- **Se cruza bastante:** en esos mundos, y con reparto igual, entre el 16 % y el 24 % de los vivos estaba al final en la mitad contraria a la que ocupaba al verlo por primera vez, en los últimos 5.000 ticks.
- **Con el máximo de 100** (64 × 128, 4 semillas por tamaño): los banquetes de 100 solo dejan entrar unos 1.650 de los 2.000 de energía por tick.
- **Con el máximo de 1.000:** entran los 2.000, y las dos zonas mantienen poblaciones parecidas (de 573 a 670 con migajas y de 584 a 637 con banquetes, 4 semillas por tipo). Las dos son habitables y ninguna es claramente más rica.

## Cambio en el simulador

Una opción más en `SimConfig`, solo desde código, como `lengthCost` y `upkeepStep`:

```ts
/** Vertical strips of equal width, west to east, each with its own rain. Replaces the packets of the whole world. */
zones?: readonly { packetsPerTick: number; packetEnergy: number }[];
```

- **Sin `zones`, nada cambia,** tampoco el orden de los números al azar. Es lo que protege los experimentos anteriores.
- Con `zones`, `dropPackets` recorre las franjas en orden y deja caer los paquetes de cada una dentro de sus celdas. `packetsPerTick` y `packetEnergy` del mundo no se usan.
- El ancho debe ser divisible entre el número de zonas; si no, `World` lanza un error.
- Un método `zoneOf(cell)` dice a qué franja pertenece una celda, para medir y para dibujar.
- El mundo es un toro, así que dos zonas se tocan por dos fronteras. Los organismos cruzan, atacan y tienen crías a través de ellas sin restricciones.
- Los organismos **no saben** en qué zona están. Solo pueden notarlo por la comida que ven.

## Cómo se mide

**Trasplante.** Al final de un mundo se toman genomas de los que viven en cada zona. Compiten mitad y mitad, sin mutaciones, en dos mundos uniformes: uno solo de migajas y otro solo de banquetes.

`ventaja local = proporción del grupo de migajas en el mundo de migajas − su proporción en el mundo de banquetes`

- **Mayor que cero:** a cada grupo le va relativamente mejor en su casa.
- **Cero:** da igual de dónde vengan, aunque un grupo sea mejor en todo. Por eso no basta con mirar quién gana.
- **Especialización en sentido fuerte:** además, cada grupo gana en su casa.

Es una medida por mundo; la unidad estadística es el mundo, no la competición.

**Descriptivo:** conducta en cada zona (movimientos y bocados por turno, robo), y cuántos organismos de cada zona tienen a su madre en la otra.

## Los dos primeros experimentos

Cada uno llevará su prerregistro, con número de mundos calculado a partir de un piloto en semillas aparte.

**034, separados.** Mundos uniformes de 64 × 128 que evolucionan aislados: unos solo de migajas, otros solo de banquetes. Se emparejan y se trasplantan.

- **Pregunta:** ¿piden estas zonas conductas distintas?
- **Control:** parejas de dos mundos de migajas. Su ventaja local debe rondar el cero.
- **No necesita `zones`:** basta con la configuración actual. Por eso va primero.

**Puerta.** Si el 034 no encuentra ventaja local, estas zonas no sirven para la pregunta, y no se construye lo demás. Se anota como resultado negativo y se piensa otro contraste. No se irán probando tamaños de paquete hasta que salga.

**035, juntos.** Un mundo de 128 × 128 con las dos zonas y paso libre.

- **Pregunta:** ¿se mantiene la especialización aunque se mezclen?
- **Control:** el mismo mundo con migajas en las dos franjas, donde "zona" es solo una etiqueta.
- **Predicción provisional:** menos ventaja local que por separado, porque se cruza bastante.

## Visor

Solo si se llega al 035, y después de él:

- Una escena con el mundo de dos zonas, con la frontera señalada y cada zona con su nombre.
- El panel muestra la población de cada zona.
- El terreno ya se tiñe según la comida; habrá que ajustar la escala al nuevo máximo por celda.

No se toca nada más. Los detalles visuales se deciden entonces, con `DESIGN.md` y la skill `impeccable`.

## Pruebas

1. Sin `zones`, un mundo da los mismos organismos, comida y totales que antes del cambio.
2. Cada franja recibe solo sus paquetes, en número y energía.
3. La energía se conserva en cada tick, con zonas.
4. La misma semilla con zonas da siempre el mismo mundo.
5. Un ancho no divisible se rechaza, y una configuración en archivo con `zones` también.
6. La ventaja local da positiva con dos genomas escritos a mano que ganen cada uno en un mundo, y ronda el cero al comparar un grupo consigo mismo.

## Criterios de aceptación

1. Los 164 tests actuales siguen en verde, sin modificarlos.
2. El 034 tiene respuesta, positiva o negativa, con su control.
3. Si se pasa la puerta, lo mismo para el 035.
4. Ninguna dependencia nueva.

## Riesgos

- **Que las zonas no pidan nada distinto.** Es el riesgo principal, y el 034 lo resuelve antes de tocar el simulador.
- **Que un programa sirva para todo.** Un genoma que mire la comida puede ir bien en las dos zonas. Sería un resultado interesante, no un fallo: generalistas en vez de especialistas.
- **Poco tiempo.** En 20.000 ticks hubo como mucho entre 110 y 300 generaciones, según el mundo. Los experimentos usarán 100.000, como los anteriores.
- **Comparar por separado y juntos** mezcla dos cosas: el paso libre y un mundo el doble de grande. El 035 se interpreta contra su propio control, no contra el 034.

## Decisiones mías, a revisar

- Dos franjas verticales, y no manchas: la frontera es la más corta posible y se ve de un vistazo.
- Paquetes de 100 frente a 10. Es un contraste claro, elegido antes de ver ninguna especialización.
- Empezar por el experimento que no necesita código nuevo en el simulador.

## Ampliación: una barrera entre zonas (2026-12-22)

La primera versión dejaba fuera los muros. El 036 y el 039 muestran que en torno a uno de cada seis mundos se separa en dos poblaciones y que eso suele durar. Para saber si es el cruce lo que impide que ocurra en los demás, hay que poder cambiarlo. La persona responsable dejó la decisión en manos de Claude.

Otra opción solo desde código:

```ts
/** Chance that a step or a birth into another zone goes ahead, 1 if missing. */
crossing?: number;
```

- Afecta a moverse y a tener crías al otro lado. Lo que no pasa falla y se cobra, como al chocar con una celda ocupada.
- **Atacar a través de la frontera sigue permitido:** la barrera es para el paso, no para la energía.
- Sin `crossing`, o fuera de la frontera, no se gasta ningún número al azar: los mundos anteriores no cambian.
- Sin `zones` no tiene efecto. Un valor fuera de 0 a 1 se rechaza.
