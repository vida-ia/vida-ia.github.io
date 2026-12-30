# 098: ¿Se recuperan si dejan de mezclarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Algunas poblaciones ya adaptadas quedan claramente peor tras 40.000 ticks mezclándose (095 a 097). Entonces casi cada organismo lleva un programa distinto. ¿Lo bueno sigue ahí, sin poder imponerse, o se ha perdido?

## Antecedentes

- El 097: ese daño aparece casi siempre cuando se mezclan mientras siguen llegando mutaciones.
- El 086: la mezcla rompe las copias de un buen programa.
- No he buscado trabajos nuevos.

## Diseño

240 mundos nuevos (semillas 98001 a 98240), con la vida del 095: 25.000 ticks con un solo padre y migajas, 40.000 con banquetes, y ahí está **el punto de partida**. Después, 40.000 ticks mezclándose cada cría con un vivo al azar, con mutación. Desde ahí, tres futuros de 20.000 ticks:

- **Sigue:** mezcla y mutación.
- **Deja de mezclarse:** un solo padre y mutación.
- **Solo elige:** un solo padre y sin mutación. No puede aparecer nada nuevo; solo se imponen los mejores programas que ya había.

Todos se enfrentan al punto de partida en los duelos del 095, a solas. Si una población se extingue, cuenta como que pierde con cero.

**Estropeada:** tras los 40.000 ticks de mezcla deja como mucho uno de cada cuatro descendientes contra su punto de partida.

## Qué he visto antes de lanzar

Cuarenta mundos de ensayo (98901 a 98940), que no se usan. Quedan estropeadas 8 poblaciones. De esas, ganan a su punto de partida:

- Ninguna si sigue.
- 4 si deja de mezclarse.
- Ninguna si solo elige.

En los 24 mundos con margen para ver diferencias, dejar de mezclarse sale mejor que seguir en 17.

## Criterio

**Validez:** hacen falta 200 mundos con todos los duelos terminados. **Control positivo:** el punto de partida gana a la población de antes del cambio de comida en al menos 7 de cada 10.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,025 cada una:

1. **¿Seguía ahí lo bueno?** Entre las estropeadas, cuántas ganan a su punto de partida cuando solo eligen. **Predigo** que menos de la mitad: se ha perdido.
2. **¿Sirve dejarlo?** Mundos en que dejar de mezclarse da más descendientes contra el punto de partida que seguir. No cuentan aquellos donde los dos futuros quedan por encima del 95 % o los dos por debajo del 5 %. **Predigo** que la mayoría.

**Potencia:** la primera, con 45 estropeadas, 98 % si se recupera una de cada cinco y 87 % si es una de cada cuatro. La segunda, con 140 mundos, 91 % si la proporción real es de 65 de cada 100.

| 1 | 2 | Lectura |
|---|---|---|
| Menos de la mitad | Sí | Lo bueno se había perdido casi siempre, y sin mezcla se vuelve a encontrar algo |
| Menos de la mitad | No se ve | Se había perdido, y no veo que dejarlo ayude en este plazo |
| Más de la mitad | Cualquiera | Seguía ahí, y la mezcla no lo dejaba imponerse |
| No se ve | Cualquiera | Queda sin decidir |

**Secundarias, sin umbral:** estropeadas que ganan o siguen estropeadas en cada futuro, victorias y empeoramientos claros en todos los mundos, y programas distintos por cada cien vivos.

## Límites conocidos

- Las estropeadas se eligen por salir mal en un duelo, y lo muy malo tiende a salir algo mejor al repetir. Eso empuja la primera prueba en contra de lo que predigo.
- «Perdido» quiere decir que ningún programa vivo, solo, basta para recuperar el nivel. Las piezas podrían seguir repartidas entre varios.
- Un mal programa puede imponerse por azar al elegir, aunque haya otro mejor muy escaso. Este diseño no lo distingue de haberlo perdido.

## Ejecución

Los 200 últimos mundos se calculan en GitHub Actions, con la tarea `.github/workflows/worlds.yml`, y los 40 primeros en el equipo de siempre. En el 097 se comprobó que las dos vías dan archivos idénticos.

```sh
seq 98001 98240 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/098-dejar-de-mezclarse/run.ts
node experiments/098-dejar-de-mezclarse/analyze.ts
```
