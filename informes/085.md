# 085: Alinear antes de mezclar

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Desde el 054, en mi mundo mezclarse sale a perder contra tener un solo padre, y nunca supe por qué. El 084 enseñó un defecto de mi mezcla: copia por número de sitio, así que un simple corrimiento le hace mezclar piezas que no se corresponden. Si primero alineara los dos programas, ¿dejaría de ser un mal negocio?

## Antecedentes

- El 063: tras un cambio de comida, las poblaciones que se mezclan pierden contra las de un solo padre y tardan más en adaptarse.
- El 084: enfrentar las piezas reconcilia a dos hermanas.
- En los seres vivos, la recombinación ocurre sobre todo entre trozos de ADN que se parecen. Es conocimiento general; no he buscado trabajos nuevos.

## La mezcla nueva

Alinea los dos programas para enfrentar las instrucciones del mismo tipo, elige un bloque de esa alineación y lo copia de la pareja. Si dentro del bloque uno tiene una instrucción que al otro le falta, viene o se va con él. Es una opción nueva del simulador, con sus tests; sin pedirla, todo sigue como antes.

## Diseño

150 mundos nuevos (semillas 85001 a 85150). Cada uno vive 25.000 ticks con un solo padre y comida en migajas. Entonces la comida pasa a banquetes, para siempre, y el mundo se divide en tres futuros con el mismo pasado, de 40.000 ticks:

- **Un solo padre.**
- **Mezcla por sitio,** la de siempre: cada cría, con cualquiera de los vivos.
- **Mezcla alineada,** igual pero alineando antes.

Todos mueren por accidente con probabilidad 1 entre 100 por tick. Al final se enfrentan por parejas: 600 de cada uno, sin mutación ni mezcla, 3.000 ticks, media de cuatro repeticiones. Gana quien deje más de la mitad de los descendientes.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (85901 a 85920), que no se usan:

- La alineada gana a un solo padre en 5 de 20, y a la de sitio en 9 de 19, con un empate.
- La de sitio gana a un solo padre en 3 de 20.
- Hay menos estériles con la alineada que con la de sitio en 17 de 20.

Yo esperaba que alinear ayudara a competir. El ensayo no apunta a eso, y mis predicciones ya lo tienen en cuenta.

## Criterio

**Validez:** hacen falta 125 mundos con los tres futuros vivos y todos los duelos terminados. **Control positivo:** un solo padre gana a su propio pasado, el de antes del cambio, en al menos 7 de cada 10.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,016 cada una:

1. **¿Sale a cuenta mezclarse si se alinea?** Alineada contra un solo padre. **Predigo** que sigue ganando un solo padre.
2. **¿Compite mejor que la mezcla de siempre?** Alineada contra la de sitio. **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,20.
3. **¿Deja menos estériles?** Alineada contra la de sitio. **Predigo** que sí.

**Potencia:** para ver una ventaja de 70 de cada 100 mundos, 99 % con 150 y 98 % con 125. Para la equivalencia, si no hay ninguna diferencia, 99 % y 98 %; si la real es de 55 de cada 100, 95 % y 89 %.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Gana un padre | Sin diferencia grande | Sí | Alinear salva crías, pero no era eso lo que hacía perder a la mezcla |
| Gana un padre | Gana la alineada | Cualquiera | El corrimiento era parte del coste, no todo |
| Sin diferencia grande, o gana la alineada | Cualquiera | Cualquiera | El corrimiento era el coste |
| Otra cosa | | | Se cuenta tal cual |

**Secundarias, sin umbral:** la mezcla de sitio contra un solo padre, nacimientos, vivos y longitud de los programas.

## Límites conocidos

- El duelo es sin mezcla: mide lo que valen los programas, no la costumbre de mezclarse.
- Alineo por tipo de instrucción y primer registro. Otra forma de alinear podría dar otra cosa.
- Aquí todas las crías se mezclan. En el 064, con una de cada diez, el coste desaparecía.

## Ejecución

```sh
seq 85001 85150 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/085-alinear-antes/run.ts
node experiments/085-alinear-antes/analyze.ts
```
