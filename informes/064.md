# 064: ¿Y si solo se mezclan de vez en cuando?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 063, quien se mezcla en cada nacimiento se adapta más despacio y pierde. Mi sospecha: cuando aparece un programa mejor, sus crías se llevan un trozo de alguien que aún no ha mejorado y la mejora se deshace. Si es eso, mezclando solo una de cada diez crías casi todas las mejoras pasarían enteras.

Hay un antecedente: Green y Noakes ("Is a little bit of sex as good as a lot?", *Journal of Theoretical Biology*, 1995) concluyen, con modelos matemáticos, que un poco de sexo da casi las mismas ventajas que mucho. Solo he leído el resumen. Allí el sexo tenía ventajas; aquí todavía no he visto ninguna.

## Diseño

El del 063, con 150 mundos nuevos (semillas 64001 a 64150) y tres futuros con el mismo pasado desde el tick 25.000:

- **Nunca:** un solo padre.
- **A veces:** cada cría se mezcla con probabilidad 1 entre 10, con cualquiera de los vivos.
- **Siempre:** cada cría se mezcla, como en el 063.

En el tick 100.000 la comida pasa de migajas a banquetes. Mido lo mismo que en el 063: el **encuentro**, 25.000 ticks después, y el **tiempo en adaptarse**, que es lo que tarda cada población en superarse a sí misma. La única diferencia es que lo compruebo cada 1.000 ticks y no cada 500, para acortar el cálculo.

## Qué he visto antes de lanzar

En cinco semillas de fuera (64980 a 64984), que nadie se extingue y que todas las comparaciones se deciden sin empates. No he mirado quién gana ni quién tarda más.

## Criterio

**Validez:** hacen falta 120 mundos con los tres futuros vivos y los duelos terminados. **Control positivo:** se repite el 063. "Siempre" tarda más que "nunca" en más de la mitad de los mundos, con p < 0,05.

**Efecto mínimo que me importa:** 65 de cada 100 mundos; la potencia es del 91 % con 150 mundos y del 85 % con 120.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Tiempo en adaptarse, "siempre" contra "a veces".** **Predigo** que "siempre" tarda más.
2. **Encuentro, "a veces" contra "nunca".** **Predigo** que no hay diferencia: sin el coste, pero sin ventaja.

| 1 | 2 | Lectura |
|---|---|---|
| "Siempre" tarda más | Gana "a veces" | Tener dos padres compensa si es de vez en cuando |
| "Siempre" tarda más | Sin diferencia | El coste venía de mezclarse demasiado, pero sigo sin ver ventajas |
| "Siempre" tarda más | Gana "nunca" | Mezclarse menos cuesta menos, y aun así cuesta |
| Sin diferencia | Cualquiera | Mi sospecha no se sostiene: la lentitud no depende de cuánto se mezclen |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,15) da p < 0,025.

**Secundarias, sin umbral:** los otros duelos, "a veces" contra "nunca" en tiempo, quién gana antes del cambio, los estériles y cuántos viven.

## Límites conocidos

- Que mezclarse menos cueste menos encaja con mi sospecha, pero no la demuestra: cualquier daño por mezcla bajaría igual.
- Solo pruebo una frecuencia intermedia.
- Un solo cambio, de migajas a banquetes, como en el 063.

## Ejecución

```sh
seq 64001 64150 | xargs -P 5 -L 1 node --max-old-space-size=256 experiments/064-de-vez-en-cuando/run.ts
node experiments/064-de-vez-en-cuando/analyze.ts
```

## Resultados

Ejecutado el 2026-12-26, con una parada por falta de memoria. Los mundos ya guardados no se repitieron. Datos en `results.json`.

**Validez y control positivo:** se cumplen. Hay 146 mundos válidos; en los otros cuatro, algún duelo de antes del cambio acabó vacío. Se repite el 063: "siempre" tarda más que "nunca" en 107 de 139 mundos, p = 1 × 10⁻¹⁰.

1. **"Siempre" tarda más que "a veces":** en 107 de 139 mundos, p = 1 × 10⁻¹⁰. Predicción cumplida.
2. **"A veces" compite igual que "nunca":** gana en 79 de 146, p = 0,36. La prueba de equivalencia da p = 0,004, así que una diferencia de 65 de cada 100 mundos queda descartada. Predicción cumplida.

Los números del control y de la primera prueba coinciden por casualidad. Lo he comprobado: en 38 de los 146 mundos las dos comparaciones salen distintas.

| | Nunca | A veces | Siempre |
|---|---|---|---|
| Se superan a sí mismas en 50.000 ticks | 140 de 146 | 142 de 146 | 106 de 146 |
| Tiempo mediano | 4.000 | 4.500 | 16.500 |
| Estériles (mediana) | 4,5 % | 5 % | 9,5 % |
| Vivos (mediana) | 868 | 883 | 866 |

**Secundarias:** "a veces" gana a "siempre" en 115 de 146 encuentros, y "siempre" gana a "nunca" en 41 de 146. En tiempo, "a veces" y "nunca" tampoco se distinguen (74 de 136).

En el 063, la mezcla ya perdía con banquetes antes del cambio. Aquí no se ve: gana en 67 de 142.

## Conclusión

**Es la segunda fila de la tabla: el coste venía de mezclarse demasiado, pero sigo sin ver ventajas.** Con una de cada diez crías mezcladas, las poblaciones se adaptan y compiten como las de un solo padre.

Con el trabajo de Green y Noakes solo encaja a medias. Mezclarse poco sale mejor que mezclarse mucho, pero aquí no aparece la ventaja que en sus modelos tiene el sexo.

**Lo que no prueba:** que la causa sea la que sospecho, que la mezcla deshace las mejoras. Cualquier daño por mezclar bajaría igual al mezclar menos. Tampoco descarta una ventaja pequeña, menor que la que podía detectar.

**Siguiente paso posible:** darle a la mezcla la ocasión más favorable, con dos mejoras distintas repartidas entre dos grupos, y ver si es capaz de juntarlas en un mismo programa.
