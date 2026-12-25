# 055: ¿Se aprovechan los que no crían?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 054, cuando la pareja podía ser cualquiera de los vivos, los nacimientos se hundieron a la veinteava parte y casi nadie sabía ya reproducirse. ¿Por qué?

**Mi idea:** ser elegido como pareja es gratis. Tener una cría cuesta la mitad de la energía; prestar un trozo de programa no cuesta nada, y basta con estar vivo. Quien no cría ahorra, vive, y sigue poniendo trozos de su programa en los hijos de los demás. Así se extendería la esterilidad.

**La alternativa:** mezclar programas distintos los rompe, y reproducirse es lo primero que se estropea.

## Diseño

90 mundos normales nuevos (semillas 55001 a 55090) hasta el tick 25.000. Desde ahí, tres futuros hasta el tick 200.000:

- **Un padre:** como siempre.
- **Cualquiera:** como en el 054. La pareja es cualquiera de los vivos.
- **Solo quien cría:** la pareja se elige entre los padres de los últimos 1.000 nacimientos, una papeleta por cría, vivos o muertos. Quien no cría no presta nada.

En los dos futuros con mezcla se mezclan casi todos los nacimientos y con la misma operación. Solo cambia quién puede ser pareja. Si la esterilidad viene de romper programas, saldrá en los dos. Si viene de aprovecharse, solo en el primero.

## Ensayo previo

`pilot.ts`, en seis mundos aparte (semillas 55901 a 55906): con "solo quien cría" sobreviven todas las poblaciones en 35.000 ticks y se mezcla el 99,9 % de los nacimientos. No he mirado cuántos nacen, porque es la pregunta.

## Criterio

**Controles positivos y validez:** el futuro de un padre gana a su población del tick 25.000 en al menos 7 de cada 10 mundos, y con "cualquiera" nacen menos que con un padre también en al menos 7 de cada 10. Hacen falta 75 mundos con todas las medidas. Una población extinguida pierde sus duelos; si se extingue la de un padre, el mundo queda fuera.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 %.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una:

1. **¿Es por aprovecharse?** Nacimientos entre los ticks 25.000 y 200.000. **Predigo** que nacen más con "solo quien cría" que con "cualquiera" en más de la mitad de los mundos.
2. **Sin aprovechados, ¿compensa mezclar?** Duelo en un mundo lleno, como en el 053 y el 054, entre "solo quien cría" y un padre. **Predigo** que gana un padre: mezclar por posición sigue rompiendo programas.

| 1 | Lectura |
|---|---|
| Nacen más con "solo quien cría" | Encaja con la idea: importa quién puede prestar. Si aun así nacen muchos menos que con un padre, romper programas también cuenta |
| Nacen menos | Mi idea está mal |
| No hay diferencia | No se sabe, salvo que se cumpla la equivalencia (margen de 0,2, p < 0,025), que iría contra mi idea |

La 2 se lee sola: gana uno, gana el otro, equivalentes o no se sabe.

**Secundarias, sin umbral:** el duelo entre los dos futuros con mezcla, colonizar, el número de vivos, y cuántos nacen en cada futuro respecto al de un padre.

## Límites conocidos

- Elegir solo entre quienes crían quita a los aprovechados, pero también prefiere a los que crían mucho: es una selección añadida. Si gana, puede ser por eso.
- Los últimos 1.000 nacimientos pueden incluir varias veces al mismo padre, así que hay menos variedad de parejas.
- La idea nació de mirar los datos del 054. Por eso se prueba en mundos nuevos.

## Ejecución

```sh
seq 55001 55090 | xargs -P 2 -L 1 node --max-old-space-size=256 experiments/055-padres-que-crian/run.ts
node experiments/055-padres-que-crian/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez y controles positivos:** se cumplen. Los 90 mundos tienen todas las medidas y nadie se extinguió. El futuro de un padre gana a su población del tick 25.000 en 88 de 90, y con "cualquiera" nacen menos que con un padre en 90 de 90.

1. **Es por quién puede prestar:** con "solo quien cría" nacen más que con "cualquiera" en 90 de 90 mundos, p = 2 × 10⁻²⁷. Predicción cumplida.
2. **Sin aprovechados, mezclar tampoco compensa:** gana en 32 de 90 mundos, p = 0,008. Predicción cumplida.

| Medianas, respecto a un padre | Solo quien cría | Cualquiera |
|---|---|---|
| Nacimientos | 1,04 | 0,04 |
| Vivos al final | 0,99 | 0,78 |
| Nacimientos que se mezclan | 99,9 % | 99,8 % |

Otras secundarias, sin umbral: "solo quien cría" gana a "cualquiera" en 85 de 90 mundos llenos, y coloniza mejor que un padre en 42 de 90.

## Conclusión

**Los nacimientos no se hunden por mezclar programas, sino por quién puede ser pareja.** La misma operación, con la misma dosis, da una población fértil o una casi estéril. La diferencia es si puede prestar su programa quien no cría.

Encaja con la idea de los aprovechados: ser pareja es gratis, y vivir mucho sin criar se convierte en una buena manera de extender el propio programa. La población entera lo paga.

**Lo que no demuestra:** no he visto a un estéril invadir una población fértil. Además, elegir entre quienes crían premia a los que crían mucho, y parte de la recuperación puede venir de ahí.

**Mezclar sigue sin ayudar.** Pierde contra un solo padre en 58 de 90 mundos. Es menos de los 7 de cada 10 que me había marcado como importante, y habla de esta forma tosca de mezclar, por posición.

**Visto después (`explore.ts`):** los estériles no son ahorradores que esperan. Aunque empiecen con 10.000 de energía, en las poblaciones de "cualquiera" solo cría el 8 % (mediana), frente al 73 % con un padre. El 90 % conserva la instrucción de reproducirse, pero su programa ya no llega a ella.

**Siguiente paso:** el 056 suelta unos pocos estériles en poblaciones fértiles.
**Añadido tras el 056:** los estériles no invaden por sí solos. Donde presta cualquiera aguantan mucho más, pero suelen ir a menos. Lo que mide este experimento sigue igual; la explicación de los aprovechados se queda corta.
