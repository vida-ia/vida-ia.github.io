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

## Resultados

Ejecutado la mañana del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Los 150 mundos son válidos y un solo padre gana a su propio pasado en 145.

1. **Sigue ganando un solo padre:** la mezcla alineada gana en 30 de 150 mundos, p = 6e-14. Predicción cumplida.
2. **Contra la mezcla de siempre, la alineada pierde:** gana en 53 de 150, p = 0,0004. Yo esperaba que no hubiera diferencia grande. **Predicción fallada.**
3. **Deja menos estériles:** en 125 de 144 mundos, con 6 empates, p = 3e-20. Predicción cumplida.

| Mediana de 150 mundos | Un solo padre | Mezcla por sitio | Mezcla alineada |
|---|---|---|---|
| Estériles | 4,0 % | 9,3 % | 5,8 % |
| Crías nacidas, frente a un solo padre | 1 | 0,90 | 0,91 |
| Vivos | 872 | 870 | 845 |
| Instrucciones por programa | 18 | 18 | 24 |

**Secundaria:** la mezcla por sitio gana a un solo padre en 27 de 149. Se repite el 063.

**Mirado después, sin prerregistrar:** los programas de la mezcla alineada son más largos en 127 de 150 mundos, y aquí cada instrucción de más encarece criar. Donde no son al menos dos instrucciones más largos, las dos mezclas quedan parejas (27 de 51). Donde sí lo son, la alineada pierde (gana en 26 de 99). Contra un solo padre, en cambio, pierde igual sea cual sea la longitud.

## Conclusión

**Es la última fila de la tabla: no lo había previsto.** Alinear cumple lo que promete, porque salva a buena parte de las crías que salían estériles. Pero no arregla el negocio y además lo empeora un poco.

**Dos cosas quedan más claras:**

- **La mezcla no pierde contra un solo padre por el corrimiento.** Con menos de la mitad de los estériles de más, pierde casi igual.
- **Copiar por sitio puede tener una virtud que no había visto.** Mi sospecha es que castiga las inserciones, porque descolocan a las crías, y así mantiene los programas cortos. Alinear quita ese freno. No lo he probado: solo he visto que las dos cosas van juntas.

**Lo que no prueba:** por qué pierde la mezcla. Queda en pie la sospecha del 063: cuando aparece un programa mejor, sus crías se llevan un trozo de alguien que todavía no ha mejorado, y la mejora se deshace.

**Siguiente paso posible:** ponerla a prueba de frente. Soltar unas pocas copias de un programa mejor en una población antigua, sin mutación, y ver si la mezcla lo deshace.
