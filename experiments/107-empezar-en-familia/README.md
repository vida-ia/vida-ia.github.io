# 107: ¿Es más fácil que aparezca si empiezan emparentados?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 106, la costumbre de mezclarse aparecía sola y a veces se imponía. ¿Qué decide cuándo? Parece cosa del mundo: en 82 mundos ganó sus dos partidas, y si cada partida fuera independiente se esperarían unos 39.

Miré 150 de esos mundos y encontré una pista. Cuanto más se parecían entre sí los programas de partida, más ganaba: 32 de 74 partidas en el cuarto más parecido y 16 de 74 en el más distinto. Tendría sentido, porque mezclar programas muy distintos rompe más crías. Pero miré seis características a la vez y la relación es débil. Aquí la pongo a prueba cambiando el parecido, en vez de buscar otra coincidencia.

## Antecedentes

- El 106, del que salen la pregunta y el diseño.
- No he buscado trabajos nuevos.

## Diseño

300 mundos nuevos (semillas 107001 a 107300), adaptados durante 65.000 ticks. De cada uno saco dos poblaciones de partida con **el mismo número de programas distintos**, un tercio de los que haya, y las mismas copias de cada uno:

- **Emparentados:** el tercio que más se parece al programa más común.
- **Al azar:** un tercio cualquiera.

Lo demás es el 106: 1.200 organismos, parásitos que evolucionan, 10.000 ticks, nadie se mezcla al empezar y una de cada mil crías nace con la costumbre contraria a la de su madre. Cada población se juega con la costumbre y con una marca que no hace nada, **cuatro veces** cada una. Una partida en la que mueren todos no cuenta.

## Qué he visto antes de lanzar

**Un primer intento no sirvió.** Hice que todos empezaran con el programa más común, y los parásitos los mataron a todos en 53 de 60 partidas.

Con el diseño de arriba, en 30 mundos de ensayo (107901 a 107930, con dos partidas de cada) que no se usan:

| | La costumbre acaba siendo mayoría | La marca | Instrucciones distintas entre dos programas |
|---|---|---|---|
| Emparentados | 18 de 56 partidas | 14 de 56 | 7,8 |
| Al azar | 23 de 59 | 12 de 59 | 13,6 |

Por mundos, la costumbre gana más veces entre emparentados en 3 y menos en 7. **El ensayo no apoya mi idea.** Si acaso, va al revés.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los cuatro casos. **Control positivo:** se repite el 106. Con programas al azar, la costumbre acaba siendo mayoría más veces que la marca, con p < 0,05.

**Una sola prueba principal,** sobre los mundos, sin los empates, umbral p < 0,05: mundos en que la costumbre acaba siendo mayoría en más de sus cuatro partidas con emparentados que al azar. **Predigo** que no hay diferencia grande: prueba de equivalencia, margen de 0,15.

**Potencia:** con 130 mundos en que haya diferencia, la equivalencia sale el 90 % de las veces si no hay ninguna y el 70 % si la proporción real es de 45 de cada 100.

| Resultado | Lectura |
|---|---|
| Sin diferencia grande | El parecido de partida no decide cuándo aparece la costumbre. La pista del 106 no llevaba a la causa |
| Gana más entre emparentados | El parecido ayuda, como sugería la pista |
| Gana más al azar | El parecido estorba. Quizá porque los parásitos pasan más fácil de uno a otro |

Si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande.

**Secundarias, sin umbral:** la costumbre contra la marca entre emparentados, las dos marcas entre sí, cómo acaba cada partida y muertes.

## Límites conocidos

- Los mismos del 106: parásitos muy agresivos y un interruptor que inventé yo.
- Los emparentados pueden ser también mejores o peores que los demás, porque se parecen al más común.
- Con el tiempo, la mutación y los parásitos cambian el parecido. Solo controlo el del principio.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 107001 107300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/107-empezar-en-familia/run.ts
node experiments/107-empezar-en-familia/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-30 en GitHub Actions, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 279 mundos; pedía 240. **Control positivo:** se repite el 106. Con programas al azar, la costumbre acaba siendo mayoría más veces que la marca en 122 de 188 mundos, p = 5e-5.

**¿Gana más entre emparentados? No hay diferencia grande.** De los 128 mundos en que cambia algo, la costumbre gana más veces entre emparentados en 61. La equivalencia sale, p = 0,002. Predicción cumplida.

| | La costumbre acaba siendo mayoría | La marca | Partidas vacías, de 1.196 | Instrucciones distintas entre dos programas |
|---|---|---|---|---|
| Emparentados | 353 de 1.048 | 179 de 1.053 | 148 y 143 | 7,9 |
| Al azar | 404 de 1.185 | 168 de 1.185 | 11 y 11 | 14,0 |

**Lo que no esperaba:** entre emparentados mueren todos en una de cada ocho partidas, y al azar en una de cada cien. Los parásitos pasan más fácil entre programas parecidos. Eso resta partidas a los emparentados en la prueba principal, pero no cambia la lectura: contando solo las que acaban con alguien vivo, la costumbre gana en 34 de cada 100 en los dos casos.

**Secundaria:** entre emparentados, la costumbre también supera a la marca, en 120 de 182 mundos.

## Conclusión

**El parecido de partida no decide cuándo aparece la costumbre de mezclarse.** Casi reducirlo a la mitad no cambia cuántas veces se impone. La pista del 106 era una coincidencia, o el parecido iba de la mano de otra cosa que sí importa.

**Empezar parecidos sí es peligroso:** la población entera desaparece con mucha más frecuencia.

**Lo que no prueba:**

- Que el parecido no influya nada. Descarto una diferencia grande, no una pequeña.
- Qué hace que unos mundos favorezcan la costumbre y otros no. Sigo sin saberlo.

**Siguiente paso posible:** ver si la costumbre se mantiene cuando ya la tienen todos.
