# Ecosistema v1: diseño

Estado: aprobada por la persona responsable el 2026-12-21, incluidas las dependencias de desarrollo `typescript` y `@types/node`.

## Intención

La persona responsable quiere dar a Claude sesiones para que desarrolle lo que elija. Claude ha elegido un mundo de organismos cuyo genoma es un programa, porque puede dar resultados que nadie ha escrito a mano y porque el trabajo se acumula entre sesiones.

La v1 es el instrumento: un mundo fiable en el que hacer experimentos.

## Objetivos

1. Simular organismos que comen, se mueven, atacan y se reproducen con mutaciones.
2. Que una misma configuración y semilla den siempre el mismo resultado.
3. Medir lo suficiente para confirmar o refutar una hipótesis.
4. Demostrar que hay selección, no solo cambio aleatorio (criterio 4).

**Fuera de la v1:** visor web, reproducción sexual, entorno variable, reconocimiento de parentesco, paralelismo, publicación y monetización.

**Sería un fracaso:** programar a mano el comportamiento "interesante", o retocar parámetros hasta que salga el resultado deseado y presentarlo como hallazgo.

## Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| **Programa lineal en intérprete propio (elegido)** | Abierto, seguro, legible al analizarlo | Muchas mutaciones son inútiles o letales |
| Redes neuronales pequeñas | Evolucionan con suavidad | Difícil entender qué hacen y por qué |
| Autocopia instrucción a instrucción (estilo Tierra) | Permite parásitos del propio mecanismo de copia | Más frágil y difícil de calibrar; candidato a una versión posterior |

En la v1 la copia la hace el mundo mediante `REPRODUCE`. Por tanto, "parásito" significa aquí un organismo que vive de robar energía a otros.

## Mundo

- Cuadrícula toroidal de 128 × 128, con un organismo por celda como máximo.
- La energía es siempre un número entero.
- En cada tick caen paquetes de energía en celdas al azar, con repetición. Lo que supere el máximo de la celda no llega a entrar en el mundo.
- Los ticks siguen este orden: caen los paquetes, se barajan los organismos vivos y cada uno juega su turno. Quien muere antes de su turno no actúa. Quien nace actúa desde el tick siguiente.

**Conservación**, comprobada en cada tick en los tests:

`energía inicial + inyectada = recursos en celdas + energía de organismos + disipada`

## Organismo

Tiene identificador, progenitor, fundador, generación, posición, energía, genoma, 8 registros enteros de 32 bits con desbordamiento circular y un contador de programa. Registros y contador se conservan entre turnos y empiezan a cero al nacer.

### Turno

1. Paga el metabolismo: `basal + ceil(instrucciones / 32)`. Si no le llega, pierde lo que le quede y muere.
2. Ejecuta hasta 16 instrucciones. Una acción termina el turno, tenga éxito o no.
3. Si acaba con energía 0, muere.

Una acción que no puede pagar no se ejecuta ni se cobra. Una que sí puede pagar pero falla (por ejemplo, moverse a una celda ocupada) se cobra. Todos los costes cuentan como energía disipada. No hay muerte por edad.

### Genoma

De 1 a 256 instrucciones de 3 bytes: `op`, `a`, `b`. La operación es `op mod 16` y los registros se toman `mod 8`, así que cualquier secuencia de bytes es un programa válido. El contador vuelve al principio al pasarse del final.

| # | Instrucción | Efecto |
|---|---|---|
| 0 | `NOP` | Nada |
| 1 | `SET a b` | `r[a] = b` (con signo, -128 a 127) |
| 2 | `MOV a b` | `r[a] = r[b]` |
| 3 | `ADD a b` | `r[a] += r[b]` |
| 4 | `SUB a b` | `r[a] -= r[b]` |
| 5 | `JMP _ b` | Salto relativo de `b` (con signo) |
| 6 | `JZ a b` | Salta si `r[a] == 0` |
| 7 | `JGT a b` | Salta si `r[a] > 0` |
| 8 | `RAND a b` | `r[a]` = entero al azar en `[0, max(1, b))`, con `b` sin signo |
| 9 | `ENERGY a` | `r[a]` = energía propia |
| 10 | `SENSE_FOOD a b` | `r[a]` = recursos en la dirección `r[b]` |
| 11 | `SENSE_ORG a b` | `r[a]` = energía del organismo en la dirección `r[b]`, o 0 |
| 12 | `MOVE a` | **Acción.** Se mueve en la dirección `r[a]` |
| 13 | `EAT` | **Acción.** Come de su propia celda |
| 14 | `ATTACK a` | **Acción.** Roba energía en la dirección `r[a]` |
| 15 | `REPRODUCE a` | **Acción.** Crea un hijo en la dirección `r[a]` |

- **Direcciones:** módulo 5 no negativo; 0 es la propia celda y 1 a 4 son norte, este, sur y oeste. `MOVE`, `ATTACK` y `REPRODUCE` fallan con 0. `SENSE_ORG` con 0 devuelve 0.
- **Saltos:** relativos a la instrucción de salto, módulo la longitud del genoma.
- **Ataque:** quita hasta `bite` a la víctima. El atacante gana la mitad, redondeada hacia abajo, y el resto se disipa. La víctima muere si llega a 0.
- **Reproducción:** pagado el coste, el hijo recibe la mitad de la energía restante, redondeada hacia abajo. Falla si la celda está ocupada o al hijo le tocaría 0.

### Mutación

Solo afecta al hijo, en este orden:

1. Cada byte puede cambiarse por otro al azar.
2. Puede insertarse una instrucción aleatoria.
3. Puede borrarse una instrucción.
4. Puede duplicarse un bloque contiguo de 1 a 16 instrucciones, insertado justo detrás del original.

Se omite la operación que deje el genoma fuera de 1 a 256 instrucciones.

## Parámetros iniciales

Son provisionales y están todos en la configuración. Se pueden calibrar hasta que el ancestro sobreviva sin llenar el mundo. Después se congelan como `baseline`, y todo cambio posterior es un experimento.

| Parámetro | Valor |
|---|---|
| Paquetes por tick / energía por paquete | 400 / 10 |
| Máximo por celda | 100 |
| Fundadores / energía de cada uno | 100 / 200 |
| Metabolismo basal | 1 |
| Coste de `MOVE` / `EAT` / `ATTACK` | 1 / 1 / 3 |
| Coste de `REPRODUCE` | 10 + número de instrucciones |
| Máximo por `EAT` / por `ATTACK` (`bite`) | 50 / 30 |
| Mutación por byte | 0,002 |
| Inserción / borrado / duplicación, por nacimiento | 0,02 cada una |

El ancestro se escribe a mano y es deliberadamente simple: come, se mueve al azar y se reproduce al superar un umbral de energía. No ataca ni usa los sentidos de dirección.

## Medición

Cada 100 ticks (configurable) se guarda una fila con:

- población, nacimientos y muertes por hambre o por ataque;
- energía en celdas, en organismos, inyectada y disipada;
- energía obtenida comiendo y atacando;
- longitud media del genoma, genomas distintos y diversidad de Shannon;
- generación máxima y población por fundador.

Al final, y opcionalmente cada N ticks, se vuelcan los organismos vivos con sus genomas.

## Estructura

```text
src/sim/        mundo, organismo, intérprete, mutación, PRNG, métricas (puro)
src/io/         configuración, CSV, JSONL
src/cli.ts      comandos run, compete y disasm
test/
experiments/    NNN-nombre/: hipótesis, configuración, resumen y conclusión
runs/           salida en bruto, fuera de git
```

`src/sim/` no importa nada de Node ni de `src/io/`. El PRNG es propio, con semilla y aritmética entera.

- `run`: simula a partir de una configuración, una semilla y un número de ticks.
- `compete`: siembra dos grupos de genomas en el mismo mundo, sin mutación, y cuenta los descendientes.
- `disasm`: muestra un genoma en forma legible.

Una configuración inválida detiene el programa con un mensaje claro. Una extinción no es un error: termina la simulación y queda registrada.

## Tecnología

TypeScript ejecutado directamente por Node 24 y tests con `node:test`, sin dependencias de ejecución. **Requieren el OK de la persona responsable** dos dependencias de desarrollo: `typescript`, para comprobar tipos, y `@types/node`. No se añade linter en la v1; `tsc` va en modo estricto.

## Criterios de aceptación

1. **Determinismo:** dos ejecuciones con igual configuración y semilla producen archivos idénticos byte a byte.
2. **Robustez:** 10.000 genomas aleatorios se ejecutan sin excepciones, y la energía se conserva en todos los ticks.
3. **Viabilidad:** con `baseline` y sin mutación, el ancestro sobrevive 20.000 ticks en al menos 9 de 10 semillas.
4. **Selección:** en 10 semillas se evoluciona durante 100.000 ticks. De cada una se toman 50 organismos al azar y compiten contra 50 ancestros durante 10.000 ticks. Los evolucionados deben acabar con más de la mitad de la población en al menos 8 de 10.
5. **Rendimiento:** 100.000 ticks con `baseline` en menos de 10 minutos en el PC de la persona responsable.

Si falla el criterio 4, se investiga y se anota. No se relaja el umbral para aprobarlo.

## Primer experimento tras la v1

**Pregunta:** si la energía escasea, ¿aparecen más ladrones?

Se comparará `baseline` con un mundo que recibe la mitad de paquetes, usando las mismas semillas. La métrica será la fracción de energía obtenida atacando. La hipótesis y el criterio de refutación se fijarán por escrito antes de ejecutarlo.

## A decisión de quien implemente

Algoritmo del PRNG, estructuras de datos, código exacto del ancestro, formato de la configuración y nombres internos.
