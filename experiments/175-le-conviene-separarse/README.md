# 175: ¿Le conviene a una madre mandar lejos a sus crías?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Si todas las crías nacen lejos de su madre, los parásitos de barrio ya no extinguen a ninguna población (174). Pero en esta serie lo bueno para todos no siempre ha convenido a quien lo hace (168 y 170). **Si solo una parte manda lejos a sus crías, ¿gana sitio? ¿Y es por los parásitos?**

Hay otra razón posible, que no tiene que ver con ellos: lejos de la madre hay menos familia con la que pelear por la comida y el espacio.

## Diseño

150 mundos nuevos (semillas 175001 a 175150). Nadie se mezcla nunca. **Dos mitades idénticas** comparten mundo, y cada programa empieza una vez en cada una:

- **Lejos:** sus crías nacen en una casilla libre al azar.
- **Al lado:** sus crías nacen junto a la madre, como siempre.

Las dos necesitan tener libre la casilla de al lado para criar, y mandar lejos no cuesta nada. Las crías tienen la costumbre de su madre. Cuatro partidas de 1.000 ticks **con parásitos de barrio**, como en el 174, y cuatro **sin parásitos**.

**La medida** es qué parte de los vivos es de la mitad que las manda lejos a los 250 ticks, de media en las partidas donde queda alguien. Si diera igual, sería la mitad.

## Qué he visto antes de lanzar

**Un primer ensayo de 11 mundos** miraba a partir de los 1.000 ticks, y allí la mitad que las manda lejos ya era el 97 % en los dos casos. Quedaba tan poco margen que no se podía comparar, así que miré antes.

**Un segundo ensayo de 30 mundos** (175901 a 175930), que no se usa:

| Ticks | 100 | 250 | 500 | 1.000 |
|---|---|---|---|---|
| Con parásitos | 52 % | **77 %** | 88 % | 94 % |
| Sin parásitos | 53 % | **74 %** | 85 % | 94 % |

No se extinguió nadie en ninguna partida. Elegí los 250 ticks después de ver esta tabla.

## Criterio

**Validez:** hacen falta 120 mundos con alguien vivo en cada momento en al menos una partida de cada tipo. Contaré también las extinciones de cada tipo, por si se concentran en uno.

Tres pruebas principales a los 250 ticks, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,0167 cada una:

1. **Con parásitos, ¿conviene mandarlas lejos?** **Predigo** que sí: son más de la mitad.
2. **¿Y sin parásitos?** **Predigo** que también.
3. **¿Añaden algo los parásitos?** **Predigo** que sí, pero poco: son más con ellos que sin ellos.

**Potencia:** más del 99 % para las tres con efectos como los del ensayo. Si el tercero fuera la mitad, alrededor de un 80 %.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Conviene sobre todo por otra razón, y los parásitos ayudan algo |
| Sí | Sí | No | Conviene, y no veo que los parásitos influyan |
| Sí | No | Sí | Conviene por los parásitos |
| No | – | – | No veo que le convenga, aunque salve a la población |

## Límites conocidos

- Mandar lejos es gratis, y en la naturaleza no suele serlo.
- Si sale también sin parásitos, no dirá por qué. Tener menos familia cerca es solo lo que sospecho.
- El control que falta es el de dos mitades con la misma costumbre. Empiezan idénticas, así que debería dar la mitad.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 175001 175150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/175-le-conviene-separarse/run.ts
node experiments/175-le-conviene-separarse/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan los 150 mundos; pedía 120. Se extinguieron 2 de las 600 partidas con parásitos y ninguna de las 600 sin ellos.

1. **Con parásitos, ¿conviene mandarlas lejos? Sí.** A los 250 ticks son el 72,7 % de los vivos, con un intervalo del 95 % de 69,3 a 75,7, p = 0,00005. Pasan de la mitad en 139 de 150 mundos. Predicción cumplida.
2. **¿Y sin parásitos? También.** Son el 68,0 %, de 64,8 a 71,0, p = 0,00005. Pasan de la mitad en 137 de 150. Predicción cumplida.
3. **¿Añaden algo los parásitos? Sí, un poco.** Son 4,7 puntos más con ellos, de 3,3 a 6,1, p = 0,00005. Predicción cumplida.

| Ticks | 100 | 250 | 500 | 1.000 |
|---|---|---|---|---|
| Con parásitos | 51 % | **73 %** | 82 % | 89 % |
| Sin parásitos | 51 % | **68 %** | 79 % | 88 % |

## Conclusión

**Mandar lejos a las crías protege a todos y además le conviene a quien lo hace.** Es la primera costumbre de esta serie que cumple las dos cosas con claridad. Buscar a la pareja más distinta protegía a todos pero perdía el sitio (168), y evitar a los casi iguales ni ganaba ni perdía (170).

**Pero no le conviene sobre todo por los parásitos.** La mayor parte de la ventaja está también sin ellos. La protección de la población sería entonces casi un regalo: una costumbre que se extiende por otro motivo y de paso evita el final.

**Lo que no prueba:**

- Por qué conviene sin parásitos. Sospecho que por tener menos familia cerca con la que competir, y no lo he medido.
- Qué pasaría si mandarlas lejos costara algo. Aquí es gratis.
