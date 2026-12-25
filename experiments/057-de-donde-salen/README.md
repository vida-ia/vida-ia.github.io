# 057: ¿De dónde salen los estériles?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 055, los nacimientos se hundían cuando cualquiera podía ser pareja. En el 056 solté estériles y no invadieron, pero seguían naciendo cinco veces menos crías. Contaba como estéril solo a quien no tiene la instrucción de reproducirse. Ahora cuento a los que no crían, tengan la instrucción o no, y pregunto cómo nace cada uno: ¿los crea la mezcla de dos programas que funcionan, o vienen de una pareja que ya era estéril?

## Diseño

**La prueba de fertilidad** (`fertility.ts`): el programa, solo en un mundo pequeño con comida, tiene hasta 9 intentos de 60 ticks (3 sorteos por 3 energías iniciales) para tener una cría. Si no la tiene, cuenta como estéril.

Las 90 poblaciones finales de "solo quien cría" del 055 (semillas 55001 a 55090). De cada una salen 1.200 fundadores en un mundo lleno, **todos fértiles según la prueba**. **Sin mutación:** solo la mezcla puede crear un programa nuevo. Los mismos fundadores, en los mismos sitios, siguen 30.000 ticks con tres reglas: sin mezcla, solo quien cría puede ser pareja, o puede serlo cualquiera de los vivos.

En cada nacimiento con mezcla anoto si la pareja era estéril y si la cría lo es.

## Qué he visto antes de lanzar

En poblaciones de fuera del experimento (55990 a 55992):

- **La prueba acierta:** la pasan entre el 99 y el 100 % de los programas a los que vi tener crías, y ninguno de 300 a los que quité la instrucción.
- En las poblaciones finales del 055 solo la pasan entre el 50 y el 75 %. Es decir, los fundadores del 056 ya llevaban muchos estériles que no conté.
- Con "cualquiera", cerca del 38 % de las parejas eran estériles. **Lo vi al medir el tiempo, así que ya sé que aparecen y no lo cuento como predicción.** No he mirado cuántas crías salen estériles en ningún caso.

## Criterio

**Validez:** sin mezcla no aparece ningún estéril en ningún mundo; en la mediana de los mundos, menos del 5 % de los padres que crían suspenden la prueba; y hacen falta 75 mundos sin extinciones y con al menos 30 nacimientos de cada tipo de pareja con "cualquiera".

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales con "cualquiera", binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **¿Se contagia?** La proporción de crías estériles es mayor con pareja estéril que con pareja fértil. **Predigo** que sí.
2. **¿De dónde viene la mayoría?** Más de la mitad de las crías estériles tiene una pareja estéril. **Predigo** que sí, aunque haya menos parejas estériles que fértiles.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | La esterilidad se contagia, y ese es su origen principal |
| Sí | No, la mayoría viene de pareja fértil | Se contagia, pero sobre todo la crea la mezcla de programas que funcionan |
| No o al revés | No, la mayoría viene de pareja fértil | La crea la mezcla. Que la pareja sea estéril no la empeora |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** proporción de estériles con cada regla en cada momento, crías estériles por tipo de pareja también con "solo quien cría", y nacimientos.

## Límites conocidos

- Son poblaciones del 055, ya usadas en el 056. Es otra pregunta, no una réplica.
- Estéril quiere decir "no cría estando solo y con comida". Un programa que solo criase entre vecinos contaría como estéril.
- Las crías muertas en su primer tick no se cuentan.
- La pareja estéril no se asigna al azar: puede parecerse más o menos al padre que una fértil. La primera prueba dice que van juntas, no por qué.

## Ejecución

Necesita antes los programas finales del 055, en `runs/055`.

```sh
seq 55001 55090 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/057-de-donde-salen/run.ts
node experiments/057-de-donde-salen/analyze.ts
```
