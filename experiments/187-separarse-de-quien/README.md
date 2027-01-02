# 187: ¿Sirve separarse si el parásito llega a cualquier parte?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mandar lejos a las crías se extiende cuando hay parásitos de barrio (179). Tiene sentido: nacen donde murió la víctima, apenas se mueven, y lejos de ellos se está más a salvo. **Si el parásito puede caer en cualquier parte, separarse no debería servir de nada. ¿Es así?**

## Diseño

200 mundos nuevos (semillas 187001 a 187200). Separarse es la única defensa: nadie se mezcla nunca y los programas no pueden alargarse. Cuántas de cada 10 crías se mandan lejos empieza repartido de 0 a 10 y cambia sola, y se pierde el 40 % de las que van lejos. Cada instrucción encarece criar.

Los mismos programas juegan tres partidas de 20.000 ticks:

- **De barrio:** cada parásito se mueve una casilla como mucho en cada tick.
- **De cualquier parte:** cada parásito cae en una casilla al azar en cada tick.
- **Sin parásitos.**

En los dos primeros casos dejan veinte crías, que nacen donde murió la víctima.

**La medida** es cuántas de cada 10 crías mandan lejos los vivos al final, de media.

## Qué he visto antes de lanzar

**Un primer ensayo de 20 mundos**, con las tres defensas disponibles como en el 186. Con parásitos de un tipo o del otro acababan casi igual, pero allí separarse apenas se usa. Por eso ahora es la única defensa.

**Un segundo ensayo de 24 mundos** (187901 a 187924), que no se usa:

| Crías lejos, de cada 10 | 1.000 ticks | 3.000 | 8.000 | 20.000 |
|---|---|---|---|---|
| De barrio | 4,5 | 5,0 | 5,4 | **5,9** |
| De cualquier parte | 3,1 | 2,6 | 2,7 | **3,8** |
| Sin parásitos | 1,8 | 1,3 | 1,2 | **1,3** |

No se extinguió ninguna. **No lo esperaba:** yo pensaba que con los parásitos de cualquier parte se quedaría como en un mundo sano, y sube. Lo que predigo sale del ensayo, no de mi idea de partida.

## Criterio

**Validez:** hacen falta 180 mundos con alguien vivo al final de las tres partidas. Contaré las extinciones de cada tipo. **Control positivo:** los parásitos de barrio suben la costumbre respecto a un mundo sin ellos, con p < 0,05.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿La suben más los de barrio que los de cualquier parte?** **Predigo** que sí.
2. **¿La suben también los de cualquier parte, respecto a un mundo sin parásitos?** **Predigo** que sí.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo, y más del 95 % si fueran la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Separarse sirve sobre todo contra el parásito cercano, pero hay otra razón que no depende de la distancia |
| Sí | No | Separarse solo sirve contra el parásito cercano |
| No | Sí | Los parásitos hacen separarse, y no veo que importe hasta dónde llegan |
| No | No | Contradictorio con el control: habría que revisar |

## Límites conocidos

- Si los de cualquier parte también la suben, no dirá por qué. Una posibilidad es que maten tanto que cambie el espacio y la comida alrededor de la madre.
- El parásito de cualquier parte cambia de sitio en cada tick, y eso puede cambiar también con cuántas víctimas se encuentra.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 187001 187200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/187-separarse-de-quien/run.ts
node experiments/187-separarse-de-quien/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 189 de los 200 mundos; pedía 180. Se extinguieron 10 partidas con parásitos de barrio, 2 con los de cualquier parte y ninguna sin ellos. **Control positivo:** los de barrio suben la costumbre 4,3 crías de cada 10, p = 0,00005.

| | Crías lejos, de cada 10 | Muertes por parásitos, mediana |
|---|---|---|
| De barrio | **6,6** | 99.196 |
| De cualquier parte | **4,6** | 127.923 |
| Sin parásitos | 2,2 | 0 |

1. **¿La suben más los de barrio? Sí.** Son 2,0 crías más de cada 10 que con los de cualquier parte, con un intervalo del 95 % de 1,6 a 2,4, p = 0,00005. Predicción cumplida.
2. **¿La suben también los de cualquier parte? Sí.** Son 2,3 más que sin parásitos, de 1,9 a 2,8, p = 0,00005. Predicción cumplida.

**Las extinguidas no cambian el resultado.** Incluso contándolas del todo en contra, las dos diferencias son de 1,6 y de 2,2 crías de cada 10.

## Conclusión

**Separarse sirve sobre todo contra el parásito cercano, pero no solo.** Alrededor de la mitad de la subida sigue ahí cuando el parásito puede caer en cualquier parte.

**Hay, pues, otra razón que no depende de la distancia.** Mi sospecha es que son las muertes: dejan huecos repartidos por el mundo, y quien manda lejos a sus crías los aprovecha.

**Lo que no prueba:**

- Esa sospecha. Se puede mirar matando al azar al mismo ritmo, sin parásitos.
