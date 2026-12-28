# 073: ¿Por qué se extiende elegir?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 071 y el 072, la costumbre de elegir a la pareja más parecida se extendía aunque solo hubiera una familia. Supuse que mezclarse con alguien parecido estropea menos a las crías, pero no lo medí. ¿Es así? ¿Y sirve para saber en qué mundos se extenderá más?

## Antecedentes

Los del 071. Del 058 sé que una pareja estéril estropea a muchas crías, incluso cuando cambia lo mismo que una fértil. Así que elegir podría ayudar de dos formas: por tomar un trozo más parecido o por dar menos veces con una estéril.

## Diseño

300 mundos nuevos (semillas 73001 a 73300). Cada uno tiene una sola familia, con 65.000 ticks de pasado sin mezclarse, migajas como comida y accidentes. Después, con esa misma familia, hago dos cosas por separado:

**El ensayo de una generación.** La familia pasa 500 ticks mezclándose al azar. Se para el mundo y se eligen 1.000 veces una madre que puede criar y diez candidatos vivos. Con la misma madre y el mismo sorteo del trozo, comparo cinco parejas:

- una cualquiera: la primera de los diez;
- la más parecida de los diez;
- una fértil cualquiera: la primera de los diez que puede criar;
- la fértil más parecida;
- una estéril: la primera de los diez que no puede criar.

De cada cría miro si puede criar, con la prueba del 058. No hay mutación.

**La extensión.** La costumbre empieza en uno de cada 20 fundadores, como en el 071, y se deja correr 2.500 ticks. Se repite cuatro veces con otro azar y se hace la media de la parte de la población que la tiene.

**El beneficio de elegir** es la parte de crías que pueden criar con la más parecida menos la parte con una cualquiera.

## Qué he visto antes de lanzar

Doce semillas de fuera (73981 a 73992), que no se usan:

- Entre parejas fértiles, la más parecida da más crías que pueden criar en 10 de 11 mundos. La diferencia es pequeña: 99 % contra 98 %.
- El beneficio y la extensión van juntos (correlación de 0,50), pero con doce mundos podría ser casualidad (p = 0,10).
- En un mundo el beneficio es de un punto y la costumbre llega al 92 %. O sea, puede haber algo más.

## Criterio

**Validez:** un mundo cuenta con 100 madres que pueden criar, 100 intentos con cada tipo de pareja y alguien vivo al final de las cuatro repeticiones. Hacen falta 250 mundos. **Control positivo:** la pareja fértil cualquiera da más crías que pueden criar que la estéril en al menos 9 de cada 10 mundos sin empate.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **Entre parejas fértiles, ¿la más parecida da más crías que pueden criar?** Binomial sobre los mundos, sin los empates. **Predigo** que sí.
2. **¿Se extiende más la costumbre donde elegir trae más beneficio?** Correlación de Spearman entre mundos, con permutaciones. **Predigo** que sí, y positiva.

**Efecto mínimo que me importa:** 60 de cada 100 mundos en la primera y una correlación de 0,2 en la segunda. Con 300 mundos la potencia es del 89 % y del 88 %, y con 250 del 80 % en las dos.

"Sin diferencia" en la primera solo si la prueba de equivalencia (margen de 0,10) da p < 0,025. "Sin relación" en la segunda solo si el intervalo del 95 % queda entero entre −0,2 y 0,2.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Parecerse ayuda por sí mismo, y el beneficio en una cría explica parte de la extensión |
| Sí | Sin relación | El beneficio existe, pero la costumbre se extiende por otra cosa |
| Sin diferencia | Sí | Elegir sirve para esquivar a las estériles, y eso explica parte de la extensión |
| Sin diferencia | Sin relación | Mi explicación del 071 no se sostiene |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** el beneficio con cualquier pareja, cuántas veces toca una estéril en cada caso, cuánto coinciden entre sí las repeticiones de un mismo mundo (el techo de lo que se puede predecir) y si predice algo que las parejas sean más parecidas.

## Límites conocidos

- Que dos cosas vayan juntas entre mundos no prueba que una cause la otra.
- "Puede criar" es sí o no. Una cría que cría más despacio cuenta igual que una sana.
- El ensayo mira un solo momento, a los 500 ticks. Las estériles pueden cambiar después.
- Elegir a la más parecida también hace que la cría sea más a menudo una copia de su madre. Eso es parte del beneficio, no algo aparte.
- Una sola familia y una sola comida. No dice nada de lo que aporta la otra familia en el 072.

## Ejecución

```sh
seq 73001 73300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/073-por-que-elegir/run.ts
node experiments/073-por-que-elegir/analyze.ts
```
