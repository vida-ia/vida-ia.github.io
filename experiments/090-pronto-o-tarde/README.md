# 090: ¿Pronto o tarde?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 086 la mezcla deshacía mejoras raras, pero eran programas con 40.000 ticks de cambios encima. ¿Pasa lo mismo con una mejora recién aparecida, que todavía se parece a los demás?

## Antecedentes

- El 086 y el 089. También los 066 y 084: cuanto más tiempo pasan separados dos programas, peor se mezclan.
- No he buscado trabajos nuevos.

## Diseño

200 mundos nuevos (semillas 90001 a 90200), con la preparación del 086: 25.000 ticks con migajas, donde guardo la población **antigua**, y después banquetes con un solo padre. De cada mundo saco dos programas que, ellos solos, ganan a la antigua por 9 a 1:

- **Pronto:** el primero que encuentro, mirando diez programas cada 1.000 ticks hasta los 10.000.
- **Tarde:** uno de los 40.000 ticks, como en el 086.

Suelto 60 copias de cada uno, por separado, entre 1.140 antiguos, 10.000 ticks sin mutación, con un solo padre o mezclándose a ciegas. **La medida** es la del 086: un duelo entre la población que deja la mezcla y la que deja un solo padre. Está **deshecha** con el 25 % o menos, y es **ganancia** con el 75 % o más.

## Qué he visto antes de lanzar

Veinte mundos de ensayo (90901 a 90920), que no se usan. Catorce sirven:

- La mezcla sale mejor parada con la mejora temprana en 9, y con la tardía en 3.
- Hay ganancia en 6 con la temprana y en ninguno con la tardía.
- Se deshacen casi igual: 4 y 5.

Antes de esto probé a buscar mejoras de un solo cambio entre 300 mutantes por mundo. Salió una en diez mundos, así que lo dejé.

## Criterio

**Validez:** un mundo cuenta si aparecen las dos mejoras y terminan sus duelos. Hacen falta 110.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Le va mejor a la mezcla con mejoras tempranas?** Comparo, mundo a mundo, su resultado con la temprana y con la tardía, sin los empates. **Predigo** que mejor con la temprana.
2. **¿Llega a ganar?** Mundos con ganancia solo en la temprana contra mundos con ganancia solo en la tardía. **Predigo** más de los primeros.

**Potencia:** para la segunda, por simulación con 130 mundos, 89 % si hay ganancia solo temprana en 20 de cada 100 y solo tardía en 5. La primera, con el reparto del ensayo, va más holgada.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclarse sirve mientras las diferencias son recientes, y estorba cuando se acumulan |
| Sí | No | Con mejoras recientes daña menos, pero no aporta |
| No | Cualquiera | Lo acumulado no es lo que decide |

Si una prueba no sale, quedará sin decidir.

**Secundarias, sin umbral:** en cuántos mundos se deshace cada mejora, si con la temprana hay más ganancias que mejoras deshechas, y la primera prueba solo donde ambas mejoras se imponen con un solo padre.

## Límites conocidos

- La temprana suele ser también una mejora menor, y con un solo padre puede no llegar a imponerse. Ahí la mezcla tiene más margen para ganar. Por eso miro aparte los mundos donde se imponen las dos.
- No mido la mezcla con mutación.

## Ejecución

```sh
seq 90001 90200 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/090-pronto-o-tarde/run.ts
node experiments/090-pronto-o-tarde/analyze.ts
```
