# 163: ¿Y si se mezclan los parásitos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse protege a las víctimas porque los parásitos solo entran donde su programa encaja, y cada cría mezclada sale distinta (162). Pero los parásitos también podrían mezclarse entre ellos, y probar así combinaciones nuevas. **¿Les conviene? ¿Depende de que sus víctimas se mezclen?**

## Diseño

120 mundos nuevos (semillas 163001 a 163120), como en el 160: parásitos que dejan 20 crías siempre, partidas de 24.000 ticks y toda la población de víctimas con la misma costumbre. Dos partidas por mundo:

- **Las víctimas no se mezclan nunca.**
- **Las víctimas se mezclan en tres de cada diez crías.**

En las dos, la mitad de los parásitos empieza **mezclándose**: en la mitad de sus crías cambian un trozo del programa que buscan por el mismo trozo del de otro parásito cualquiera. La otra mitad no lo hace nunca. Las crías heredan la costumbre y una de cada cien sale con la contraria. Los que llegan de fuera tienen la de uno de los que ya hay.

**La medida** es qué parte de los parásitos se mezcla, de media en toda la partida. Si diera igual, sería la mitad.

**Nuevo en el código:** `mix`, `switches` y `mixes` en los parásitos, apagados por defecto y con pruebas automáticas. Lo anterior sigue saliendo idéntico.

## Qué he visto antes de lanzar

Dos intentos descartados, con los mismos 20 mundos del ensayo:

1. **Todos los parásitos con la misma costumbre,** contando muertes. Con víctimas que se mezclan, los parásitos que también lo hacen mataban menos en 10 de 15 mundos. Demasiado ruido para saber algo, y por eso pasé a que compitan en el mismo mundo.
2. **Los que llegan de fuera, con la costumbre a cara o cruz.** Donde quedan pocos parásitos casi todos son recién llegados, y eso empujaba el resultado hacia la mitad.

**El ensayo con el diseño de arriba,** 20 mundos (163901 a 163920) que no se usan. En dos se extinguieron las víctimas y no cuentan:

| | Parásitos que se mezclan, de media | Mundos en que son más de la mitad |
|---|---|---|
| Las víctimas no se mezclan | **8 %** | 0 de 18 |
| Las víctimas se mezclan | **49 %** | 10 de 18 |

Con víctimas que se mezclan, cada mundo acaba cerca de un extremo o del otro.

## Criterio

**Validez:** hacen falta 90 mundos con víctimas vivas al final de las dos partidas. **Control positivo:** se repite el 160. Los parásitos matan menos si las víctimas se mezclan, en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **¿Les perjudica mezclarse si las víctimas no lo hacen?** **Predigo** que los que se mezclan son menos de la mitad en la mayoría de los mundos.
2. **¿Cambia si las víctimas se mezclan?** Diferencia media entre las dos partidas, cambiando signos al azar. **Predigo** que entonces se mezclan más parásitos.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclarse hunde a los parásitos cuando sus víctimas son copias, y deja de hacerlo cuando se mezclan |
| Sí | No | Les perjudica, hagan lo que hagan las víctimas |
| No | Sí | Responden a las víctimas, pero no veo que les perjudique |
| No | No | No veo que mezclarse les importe |

**Sin predicción:** si con víctimas que se mezclan les llega a convenir. En el ensayo sale justo la mitad, y eso no me da base para apostar.

## Límites conocidos

- **Con víctimas que se mezclan quedan muy pocos parásitos,** unas decenas. Ahí manda mucho la suerte, y la suerte sola daría también un 49 %. Así que la segunda prueba puede decir que mezclarse deja de hundirlos, no que les sirva.
- Un solo grado de mezcla para los parásitos, la mitad de las crías, y con cualquiera del mundo.
- Una de cada diez crías de parásito aprende de la víctima en vez de heredar, en las dos clases.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 163001 163120 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/163-parasitos-que-se-mezclan/run.ts
node experiments/163-parasitos-que-se-mezclan/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 114 de los 120 mundos; pedía 90. **Control positivo:** los parásitos matan menos si las víctimas se mezclan en los 114 mundos.

1. **¿Les perjudica mezclarse si las víctimas no lo hacen? Sí.** Los que se mezclan son menos de la mitad en 112 de 114 mundos, p = 6e-31, y de media un 11 %. Predicción cumplida.
2. **¿Cambia si las víctimas se mezclan? Sí.** Entonces son 23 puntos más, con un intervalo del 95 % de 17 a 30, p = 0,00005. Predicción cumplida.

| | Parásitos que se mezclan, de media | Mundos en que son más de la mitad |
|---|---|---|
| Las víctimas no se mezclan | **11 %** | 2 de 114 |
| Las víctimas se mezclan | **34 %** | 36 de 114 |

**Lo que miraba sin predicción: no les conviene en ningún caso.** Con víctimas que se mezclan, los parásitos que también lo hacen se quedan 16 puntos por debajo de la mitad, con un intervalo de 9 a 22. En el ensayo salía justo la mitad, y no aposté por eso.

## Conclusión

**Mezclarse no les sirve a los parásitos.** Les perjudica mucho cuando sus víctimas son copias, y menos cuando se mezclan.

**Parte de ese «menos» puede ser solo suerte.** Con víctimas que se mezclan quedan unas decenas de parásitos, y con tan pocos el azar pesa más que la ventaja de unos u otros. Eso acerca el resultado a la mitad sin que mezclarse mejore nada.

**La misma jugada vale para la víctima y no para el parásito.** La víctima gana siendo distinta. El parásito necesita parecerse a alguien que esté vivo, y su programa ya es copia de uno. Cambiarle un trozo por el de otro parásito suele alejarlo de los dos. Esto último es lo que sospecho, no lo que he medido.

**Lo que no prueba:**

- Que no les sirva nunca. Solo he probado un grado de mezcla y un tipo de parásito, que además puede copiar a sus víctimas. Si no pudiera, mezclarse podría ser su forma de probar cosas nuevas.
