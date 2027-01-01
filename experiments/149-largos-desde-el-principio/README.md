# 149: ¿Frena la mezcla empezar con programas largos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 148, la mezcla se impuso en 87 de los 182 mundos con programas cortos y en 6 de los 118 con programas largos. Lo vi después y la longitud no la elegí yo, así que podía deberse a otra cosa. **Ahora la elijo:** los mismos programas, con y sin relleno.

**Por qué podría importar.** Estos parásitos reconocen el programa entero. En cada cría cambia algún trozo, y cuantos más trozos hay, más cambios se acumulan. Un programa largo se les escaparía solo, sin mezclarse.

## Diseño

300 mundos nuevos (semillas 149001 a 149300), como los fijos del 148: mitad que mezcla todas sus crías y mitad que se reproduce sola, una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre, y los parásitos empiezan dejando 3 crías y evolucionan. Partidas de 24.000 ticks, dos de cada tipo:

- **Tal cual:** los programas del mundo adaptado.
- **Con relleno:** los mismos, con 16 instrucciones más: un salto y 15 al azar que nunca se ejecutan. Al empezar hacen exactamente lo mismo. El relleno es igual para todos los de un mundo, así que no los hace más distintos entre sí.

**La longitud no cuesta nada** en ninguna de las dos. Si costara, los largos criarían más despacio y no sabría a qué se debe la diferencia.

**La medida** es la del 147 y el 148: la mezcla se impone en un mundo si se mezclan más de la mitad de los vivos, de media en los últimos 8.000 ticks y en las dos partidas.

## Qué he visto antes de lanzar

Un prototipo de 11 mundos (149931 a 149941) y **un ensayo de 20** (149901 a 149920), que no se usan. Los números del ensayo:

| | Tal cual | Con relleno |
|---|---|---|
| Mundos en que la mezcla se impone | **6 de 20** | **0 de 20** |
| Parte que se mezcla (mediana) | 28 % | 11 % |
| Parásitos vivos al final (mediana) | 5.003 | **18** |
| Víctimas que matan en total (mediana) | 40.777 | **665** |

En el prototipo la mezcla se impuso en 1 de 11 tal cual y en ninguno con relleno. **La media de los que se mezclan no separa bien los dos casos:** es mayor sin relleno en 11 de 20 mundos. Donde la mezcla no se impone, casi desaparece en ambos.

## Criterio

**Validez:** hacen falta 240 mundos con víctimas vivas en los últimos 8.000 ticks en los dos tipos de partida. **Control positivo:** los programas con relleno siguen siendo más largos al final en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales, umbral p < 0,025 cada una:

1. **¿Frena la mezcla?** Cuento los mundos donde la mezcla se impone en un solo tipo de partida. **Predigo** que en la mayoría de ellos es con los programas tal cual.
2. **¿Se escapan de los parásitos?** **Predigo** que con relleno los parásitos matan menos víctimas en la mayoría de los mundos.

**Potencia:** espero unos 90 mundos para la primera. Con 45 bastaría para verla el 87 % de las veces si tres de cada cuatro son sin relleno.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Ser largo frena la mezcla, y encaja con que los parásitos no pueden seguirles |
| Sí | No | La frena por otra razón |
| No | Sí | Los parásitos aprietan menos, pero no veo que eso frene la mezcla |
| No | No | La longitud del principio no era la causa |

**Secundarias, sin umbral:** en cuántos mundos se impone la mezcla en cada caso, qué parte se mezcla, si los parásitos acaban dejando menos crías con relleno, y si sin relleno se vuelve a ver más mezcla donde los programas son cortos.

## Límites conocidos

- La segunda prueba enseña que las dos cosas van juntas. No separa si la mezcla pierde **porque** los parásitos no aprietan.
- El relleno puede ayudar a la mezcla por otro lado (141): cortar por un trozo que no se ejecuta estropea menos. Iría en contra de lo que predigo.
- Todo depende de que estos parásitos miren el programa entero. Con unos que solo miraran una parte podría salir otra cosa.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 149001 149300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/149-largos-desde-el-principio/run.ts
node experiments/149-largos-desde-el-principio/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 300 mundos; pedía 240. **Control positivo:** los programas con relleno siguen siendo más largos al final en los 300.

1. **¿Frena la mezcla? Sí.** Se impone en 81 mundos con los programas tal cual y en **ninguno** con relleno, p = 8e-25. Predicción cumplida.
2. **¿Se escapan de los parásitos? Sí.** Con relleno los parásitos matan menos en 299 de 300 mundos, p = 3e-88. Predicción cumplida.

| Mediana a los 24.000 ticks | Tal cual | Con relleno |
|---|---|---|
| Instrucciones | 19 | 34 |
| Parásitos vivos | 6.774 | **31** |
| Víctimas que matan en total | 52.830 | **864** |
| Crías que deja cada parásito por víctima | 14,8 | 5,1 |

**Secundarias, sin umbral:**

- **Se mezclan más sin relleno** en 193 de 300 mundos: 23 % contra 9 % en la mediana.
- **Con relleno los parásitos se vuelven menos agresivos** en 299 de 300.
- **Sin relleno se repite lo del 148:** se mezclan más donde los programas son cortos, correlación de -0,63.

## Conclusión

**La longitud del principio sí es una causa.** Con 16 instrucciones más, que nunca se ejecutan, la mezcla deja de imponerse en todos los mundos donde lo hacía.

**La explicación que mejor encaja:** a un programa largo los parásitos no le siguen el paso. Sus crías acumulan más cambios sin perder nada, porque muchos caen en el relleno, y dejan de ser reconocibles. Sin parásitos que aprieten, mezclarse vuelve a salir caro.

**Es distinto de lo que sospechaba en el 147.** No hace falta que los programas se alarguen durante la partida. Basta con que ya sean largos.

**Lo que no prueba:**

- Que la mezcla pierda **porque** faltan parásitos. Las dos cosas van juntas; no las he separado. **Añadido después:** el 150 las separa, y la mezcla vuelve al devolver la fuerza a los parásitos.
- Que pase con parásitos que miren solo una parte del programa.
- Dónde está el límite. Solo he probado un relleno.
