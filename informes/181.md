# 181: ¿Lo llevan los programas?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos de barrio, unas poblaciones acaban mandando lejos a casi todas sus crías y otras a casi ninguna, y por dónde empiecen importa poco (180). Como pista, dos partidas con los mismos programas solían acabar en el mismo lado. **¿Lo llevan dentro los programas que quedan al final? Si vuelven a empezar con la costumbre repartida de nuevo, ¿acaban donde acabaron?**

## Diseño

250 mundos nuevos (semillas 181001 a 181250), como en el 179: nadie se mezcla nunca, hay parásitos de barrio y se pierde el 40 % de las crías que van lejos. La costumbre es cuántas de cada 10 crías se mandan lejos; las crías la heredan y a veces cambia en uno. En cada mundo hay tres partidas de 20.000 ticks:

- **Primera:** con los programas adaptados y la costumbre repartida por igual de 0 a 10.
- **Otra vez:** con los programas que quedaban al final de la primera. La costumbre se reparte de nuevo por igual, así que **de la primera partida solo pasan los programas**.
- **De cero:** con los programas del principio, como la primera, pero con otro azar.

Las tres tienen parásitos nuevos.

**La medida** es la costumbre media de los vivos al final de cada partida.

## Qué he visto antes de lanzar

**Una sospecha descartada.** Creía que los programas que se mueven mucho ya separaban a su familia ellos solos. En 40 mundos de ensayos anteriores el movimiento de la población adaptada apenas se relaciona con el final, y en otras 30 poblaciones ya acabadas tampoco distingue las de arriba de las de abajo. Esas 30 sí tenían algo en común: cada una desciende de un solo fundador.

**Un ensayo de 20 mundos** (181901 a 181920), que no se usa. En 19 quedaba alguien en las tres partidas:

| Comparada con la primera | Otra vez | De cero |
|---|---|---|
| Correlación | **0,90** | 0,63 |
| Distancia media, en crías de cada 10 | **1,0** | 1,9 |
| Acaban en el mismo lado, de 19 | 18 | 15 |

Con tan pocos mundos la diferencia entre las dos distancias no se distingue del azar (p = 0,09).

## Criterio

**Validez:** hacen falta 200 mundos con alguien vivo al final de las tres partidas. Contaré las extinciones de cada una.

Dos pruebas principales, bilaterales. Umbral p < 0,025 cada una:

1. **¿Repiten?** **Predigo** que sí: el final de "otra vez" se correlaciona con el de la primera. El azar se calcula emparejando los mundos de otra forma.
2. **¿Más que volviendo de cero?** **Predigo** que sí: "otra vez" acaba más cerca de la primera que "de cero". Se cambian signos al azar sobre la diferencia entre las dos distancias en cada mundo.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si el segundo fuera la mitad, alrededor de un 87 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Los programas que quedan llevan consigo el final, y la primera partida ayudó a decidir cuáles quedaban |
| Sí | No | El final se repite, pero no veo que más que con los programas del principio |
| No | – | No veo que los programas lleven el final |

**Sin predicción:** la correlación entre la primera y la que vuelve de cero. Confirmaría la pista del 180.

## Límites conocidos

- No dirá qué tienen esos programas, solo si lo llevan ellos.
- Los parásitos que llegan en "otra vez" nacen apuntando a los programas que quedaban. En las otras dos apuntan a los del principio.
- Al final de la primera queda la descendencia de muy pocos fundadores. "Otra vez" empieza con menos variedad, y eso podría bastar para que repitiera más.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 181001 181250 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/181-lo-llevan-los-programas/run.ts
node experiments/181-lo-llevan-los-programas/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 239 de los 250 mundos; pedía 200. Se extinguieron 1 de las primeras partidas, 6 de las de "otra vez" y 4 de las "de cero".

1. **¿Repiten? Sí.** La correlación entre "otra vez" y la primera es de 0,81, con un intervalo del 95 % de 0,75 a 0,87, p = 0,00005. Predicción cumplida.
2. **¿Más que volviendo de cero? Sí.** "Otra vez" acaba 1,0 crías de cada 10 más cerca de la primera, de 0,7 a 1,4, p = 0,00005. Predicción cumplida.

| Comparada con la primera | Otra vez | De cero |
|---|---|---|
| Correlación | **0,81** | 0,45 |
| Distancia media, en crías de cada 10 | **1,3** | 2,3 |
| Acaban en el mismo lado, de 239 | 210 | 175 |

**Lo que miraba sin predicción:** la correlación volviendo de cero es de 0,45, con un intervalo de 0,32 a 0,56. Confirma la pista del 180: los programas del principio ya inclinan el final.

**Las extinguidas no cambian el resultado.** Contándolas como 0 o como 10, "otra vez" sigue acabando 1,0 crías más cerca.

## Conclusión

**El final lo llevan los programas que quedan.** La costumbre se reparte de nuevo, los parásitos son otros, y aun así la población vuelve casi siempre al mismo lado.

**La primera partida decide cuáles quedan.** Por eso repetir con los ganadores se parece más que volver al principio, donde puede ganar otro.

**Lo que no prueba:**

- Qué tienen esos programas.
- Que sea algo del programa y no de tener menos variedad. "Otra vez" empieza con la descendencia de muy pocos fundadores, y eso también ayuda a repetir.
