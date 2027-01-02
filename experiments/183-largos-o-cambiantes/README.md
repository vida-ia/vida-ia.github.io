# 183: ¿Protege ser largo, o cambiar más al nacer?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos de barrio, 12 instrucciones que nunca se ejecutan bastan para que una población apenas mande lejos a sus crías (182). Creo que es porque en un programa largo cambian más instrucciones en cada nacimiento, y la cría se parece menos a su madre. Pero en el 182 la longitud y los cambios iban juntos. **¿Qué cuenta: los cambios por cría, la longitud o las dos cosas?**

## Diseño

250 mundos nuevos (semillas 183001 a 183250), como en el 182 y siempre **con parásitos de barrio**: nadie se mezcla nunca, se pierde el 40 % de las crías que van lejos, y la costumbre empieza repartida de 0 a 10 y cambia sola.

Los mismos programas juegan cuatro partidas de 20.000 ticks:

| | Pocos cambios por cría | Muchos cambios por cría |
|---|---|---|
| **Cortos** (1 instrucción de relleno) | los de siempre | más de lo habitual |
| **Largos** (12 de relleno) | menos de lo habitual | los de siempre |

Los largos miden de media alrededor de 1,5 veces lo que los cortos. En cada mundo, las probabilidades de cambio se multiplican o se dividen por esa proporción. Así, de media, en las dos casillas de cada columna cambia más o menos el mismo número de instrucciones por nacimiento.

**La medida** es cuántas de cada 10 crías mandan lejos los vivos al final, de media.

## Qué he visto antes de lanzar

**Un ensayo de 24 mundos** (183901 a 183924), que no se usa. Crías lejos, de cada 10:

| | Pocos cambios | Muchos cambios |
|---|---|---|
| **Cortos** | 6,0 | 4,8 |
| **Largos** | 4,2 | 2,9 |

Y muertes por parásitos, mediana:

| | Pocos cambios | Muchos cambios |
|---|---|---|
| **Cortos** | 84.446 | 23.401 |
| **Largos** | 90.153 | 16.947 |

No se extinguió ninguna. Yo esperaba que solo contaran los cambios. El ensayo apunta a que cuentan las dos cosas, y es lo que predigo.

## Criterio

**Validez:** hacen falta 225 mundos con alguien vivo al final de las cuatro partidas. Contaré las extinciones de cada una.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Los cambios:** a igual longitud, ¿cambiar más baja la costumbre? Es la media de las dos filas. **Predigo** que sí.
2. **La longitud:** con los mismos cambios, ¿ser largo la baja? Es la media de las dos columnas. **Predigo** que sí.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo, y alrededor del 99 % si fueran la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Cuentan las dos cosas |
| Sí | No | Cuentan los cambios, y no veo que la longitud añada nada |
| No | Sí | Cuenta la longitud por algo que no son los cambios |
| No | No | No veo ninguna de las dos por separado |

**Sin predicción:** cada fila y cada columna por su cuenta, y las muertes.

## Límites conocidos

- **Igualar los cambios no es exacto.** Algunos añaden o quitan una instrucción y desplazan todo lo de detrás. En un programa largo son menos frecuentes con este arreglo, pero cada uno desfigura más. El número medio se parece; el reparto, no.
- Cambiar más también estropea más veces las instrucciones que sí se ejecutan, y eso puede costar algo por su cuenta.
- Una sola proporción, la que da 12 instrucciones de relleno.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 183001 183250 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/183-largos-o-cambiantes/run.ts
node experiments/183-largos-o-cambiantes/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 250 mundos; pedía 225. No se extinguió ninguna partida. Los largos miden de media 1,55 veces lo que los cortos.

Crías mandadas lejos, de cada 10:

| | Pocos cambios | Muchos cambios |
|---|---|---|
| **Cortos** | 5,7 | 4,6 |
| **Largos** | 3,9 | **2,4** |

1. **Los cambios: a igual longitud, ¿cambiar más baja la costumbre? Sí.** Baja 1,3 crías de cada 10, con un intervalo del 95 % de 1,0 a 1,6, p = 0,00005. Predicción cumplida.
2. **La longitud: con los mismos cambios, ¿ser largo la baja? Sí.** Baja 2,0, de 1,7 a 2,4, p = 0,00005. Predicción cumplida.

**Lo que miraba sin predicción:** las dos filas y las dos columnas van en el mismo sentido por su cuenta, las cuatro con p = 0,00005. Muertes por parásitos, mediana:

| | Pocos cambios | Muchos cambios |
|---|---|---|
| **Cortos** | 98.546 | 42.358 |
| **Largos** | 75.169 | **13.646** |

## Conclusión

**Mi explicación del 182 se quedaba corta.** Cambiar más al nacer protege, pero ser largo protege también con los mismos cambios, y al menos tanto.

**Una explicación posible de lo segundo:** en un programa largo, añadir o quitar una instrucción desplaza todo lo de detrás y lo deja irreconocible de golpe. Además, el relleno puede cambiar sin estropear nada. No he separado esas dos ideas.

**Lo que no prueba:**

- Por qué protege la longitud por sí misma.
- Que las poblaciones elijan esa defensa. Aquí la longitud la ponía yo y no podía cambiar.
