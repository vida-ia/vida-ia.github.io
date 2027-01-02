# 182: ¿Son los programas largos los que no necesitan separarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos de barrio, unas poblaciones acaban mandando lejos a casi todas sus crías y otras a casi ninguna, y lo llevan dentro los programas que quedan (181). **¿Qué tienen?**

Miré la longitud de los programas de 29 poblaciones ya acabadas, de ensayos anteriores. En las 11 que mandaban lejos a menos de 2 de cada 10 crías medían entre 18 y 33 instrucciones, unas 25 de media. En las 10 que mandaban a más de 8, entre 13 y 22, unas 18.

Tendría sentido. Cada instrucción puede cambiar al nacer, así que una cría de un programa largo se parece menos a su madre, y el parásito que mató a la madre la reconoce peor. Pero los programas largos podrían tener otra cosa. **Para saberlo, alargo yo los mismos programas con instrucciones que nunca se ejecutan.**

## Diseño

200 mundos nuevos (semillas 182001 a 182200), como en el 179: nadie se mezcla nunca, se pierde el 40 % de las crías que van lejos, y la costumbre empieza repartida de 0 a 10 y cambia sola.

A los programas de la misma población les añado al final un salto y, detrás, relleno al azar, distinto en cada uno. El salto lo esquiva, así que al principio nunca se ejecuta:

- **Relleno corto:** 1 instrucción.
- **Relleno largo:** 12 instrucciones.

Los dos llevan el salto, para que solo cambie la longitud. Ser largo no cuesta nada en estas partidas, y la longitud no cambia al nacer. Cada uno juega una partida de 20.000 ticks **con parásitos de barrio** y otra **sin parásitos**.

**La medida** es cuántas de cada 10 crías mandan lejos los vivos al final, de media.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (182901 a 182920), que no se usa:

| | Relleno corto | Relleno largo | Baja |
|---|---|---|---|
| Con parásitos | 6,2 | **3,0** | 3,2 |
| Sin parásitos | 2,5 | 1,6 | 0,9 |
| Muertes por parásitos, mediana | 85.232 | 16.664 | |

No se extinguió ninguna.

## Criterio

**Validez:** hacen falta 180 mundos con alguien vivo al final de las cuatro partidas. Contaré las extinciones de cada una, por si se concentran.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Con parásitos, ¿el relleno largo baja la costumbre?** **Predigo** que sí.
2. **¿La baja más que sin parásitos?** **Predigo** que sí.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si fueran la mitad, más del 99 % para la primera y alrededor de un 95 % para la segunda.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Ser largo hace menos falta separarse, y es por los parásitos al menos en parte |
| Sí | No | Ser largo baja la costumbre, y no veo que sea por los parásitos |
| No | – | No veo que la longitud sea lo que decide |

**Sin predicción:** si sin parásitos también baja, las muertes, y la relación entre lo largos que ya eran los programas y la costumbre con relleno corto.

## Límites conocidos

- El relleno es distinto en cada fundador. Además de alargar, añade variedad al empezar, aunque al final queda la descendencia de muy pocos.
- El salto y el relleno también pueden cambiar al nacer, y entonces parte del relleno podría llegar a ejecutarse.
- Una sola cantidad, 12 instrucciones.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 182001 182200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/182-programas-largos/run.ts
node experiments/182-programas-largos/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 200 mundos; pedía 180. No se extinguió ninguna partida.

| Crías lejos, de cada 10 | Relleno corto | Relleno largo |
|---|---|---|
| Con parásitos | 5,9 | **2,3** |
| Sin parásitos | 2,0 | 2,4 |
| Muertes por parásitos, mediana | 101.048 | **13.805** |

1. **Con parásitos, ¿el relleno largo baja la costumbre? Sí.** Baja 3,6 crías de cada 10, con un intervalo del 95 % de 3,1 a 4,1, p = 0,00005. Pasa en 163 de 200 mundos. Predicción cumplida.
2. **¿La baja más que sin parásitos? Sí.** La diferencia es de 3,9, de 3,4 a 4,4, p = 0,00005. Predicción cumplida.

**Lo que miraba sin predicción:**

- **Sin parásitos no baja.** Incluso sube un poco, 0,3 crías de cada 10, de 0,1 a 0,7. En el ensayo parecía bajar.
- **Las muertes caen a la séptima parte.**
- **Cuanto más largos ya eran los programas, menos crías mandan lejos con parásitos** (correlación de -0,46). Sin parásitos no hay relación (-0,02).

## Conclusión

**Ser largo hace menos falta separarse, y es por los parásitos.** Doce instrucciones que no hacen nada bastan para que la costumbre de mandar lejos a las crías se quede donde estaría en un mundo sano.

**Son dos defensas para lo mismo.** O la familia se separa, o se diferencia quedándose junta. Quien ya tiene una apenas paga por la otra.

**Lo que no prueba:**

- Cómo protege la longitud. Creo que es porque cada cría trae más cambios, pero aquí la longitud y los cambios van juntos.
- Qué pasaría si ser largo costara. Aquí era gratis.
