# 153: ¿Gana la mezcla más mundos con más tiempo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos que evolucionan, la mezcla se impone en uno de cada cuatro mundos. Pero todas las partidas acababan a los 24.000 ticks, con los parásitos todavía empeorando. **¿Es ese el reparto final o una foto a mitad de camino?**

## Diseño

300 mundos nuevos (semillas 153001 a 153300), con las partidas del 149 sin relleno: mitad que mezcla todas sus crías y mitad que se reproduce sola, con los mismos programas. Una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre, la longitud no cuesta nada, y los parásitos empiezan dejando 3 crías y evolucionan. **Duran 72.000 ticks en lugar de 24.000.** Hay una partida por mundo, porque son el triple de largas.

**La medida:** divido la partida en nueve tramos de 8.000 ticks. La mezcla tiene un mundo en un tramo si de media se mezclan más de la mitad de los vivos. Comparo el tercer tramo, el que miraban los experimentos anteriores, con el último.

## Qué he visto antes de lanzar

**En los datos ya publicados** del 147 al 152, la mezcla tenía cada vez más mundos. En el 151, por ejemplo, 32, 52, 71 y 84 de 300 a los 2.000, 8.000, 16.000 y 24.000 ticks.

**Un ensayo de 27 mundos** (153901 a 153927), que no se usan:

| Ticks | 8.000 | 16.000 | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|---|
| Mundos de la mezcla | 1 | 4 | **4** | 5 | 6 | **7** |

Los 4 que tenía a los 24.000 los seguía teniendo al final, y ganó 3 más. En los 10 primeros mundos del ensayo no ganó ninguno después de los 16.000 ticks, así que el avance es lento.

**También descarté otra idea:** empezar con copias de un solo programa o de diez, para ver si la mezcla necesita variedad. En 7 mundos no cambió el final, y muchos programas sueltos no saben vivir solos.

## Criterio

**Validez:** hacen falta 240 mundos con víctimas vivas en el tercer tramo y en el último. **Control positivo:** los parásitos dejan más crías al final que a los 24.000 ticks en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales, umbral p < 0,0167 cada una:

1. **¿Conserva lo ganado?** De los mundos que tenía a los 24.000 ticks, **predigo** que a los 72.000 conserva la mayoría.
2. **¿Gana más?** De los mundos que cambian de manos entre los dos tramos, **predigo** que la mayoría los gana la mezcla.
3. **¿Llega a ser lo normal?** **Predigo** que no: a los 72.000 ticks sigue sin tener la mayoría de los mundos.

**Potencia:** espero unos 50 a 70 mundos para la primera y unos 40 para la segunda. Con 50 se vería el 90 % de las veces si conserva tres de cada cuatro; con 40, el 82 % si gana tres de cada cuatro. La tercera, con 300, el 84 % si la tiene en 40 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Avanza despacio y no retrocede, pero a los 72.000 ticks sigue siendo minoría |
| Sí | Sí | No | Con tiempo, mezclarse llega a ser lo normal o casi |
| Sí | No | Sí | El reparto de los 24.000 ticks era más o menos el final |
| No | Cualquiera | Cualquiera | Los mundos cambian de manos: lo que se veía a los 24.000 no era estable |

Cualquier otra combinación la cuento tal cual.

**Secundarias, sin umbral:** cuántos mundos gana y pierde en cada tramo, y en cuántos llega a tener la mayoría alguna vez.

## Límites conocidos

- Aunque siga subiendo, 72.000 ticks tampoco son el final.
- Aquí los parásitos pueden empeorar sin que les cueste nada (144). Con un precio (145), podrían dejar de empujar.
- Una partida por mundo es más ruidosa que la media de dos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 153001 153300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/153-con-mas-tiempo/run.ts
node experiments/153-con-mas-tiempo/analyze.ts
```

## Resultados

Ejecutado la mañana del 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 299 mundos de 300; pedía 240. **Control positivo:** los parásitos dejan más crías al final que a los 24.000 ticks en 293 de 299.

1. **¿Conserva lo ganado? Sí.** De los 85 mundos que tenía a los 24.000 ticks, a los 72.000 conserva 80, p = 2e-18. Predicción cumplida.
2. **¿Gana más? Sí.** De los 60 que cambian de manos, la mezcla gana 55, p = 1e-11. Predicción cumplida.
3. **¿Sigue siendo minoría? No se sabe.** Al final tiene 135 mundos de 299, un 45 %. No llega a la mitad, pero la diferencia no basta para asegurarlo (p = 0,11). **Mi predicción no se cumple.**

| Ticks | Mundos de la mezcla | Gana en el tramo | Pierde en el tramo |
|---|---|---|---|
| 8.000 | 35 | | |
| 16.000 | 63 | 30 | 2 |
| 24.000 | **85** | 25 | 3 |
| 32.000 | 100 | 18 | 3 |
| 40.000 | 112 | 14 | 2 |
| 48.000 | 115 | 7 | 4 |
| 56.000 | 122 | 8 | 1 |
| 64.000 | 125 | 6 | 3 |
| 72.000 | **135** | 12 | 2 |

**Secundaria, sin umbral:** la mezcla llega a tener la mayoría en algún tramo en 145 mundos.

## Conclusión

**Uno de cada cuatro era una foto a mitad de camino.** Con el triple de tiempo la mezcla tiene casi la mitad de los mundos, y cada tramo gana más de los que pierde.

**Se comporta como un trinquete:** cuesta que entre en un mundo, pero una vez dentro rara vez sale. Mientras tanto los parásitos siguen empeorando, de 14 a 23 crías por víctima, y eso empuja en la misma dirección.

**Esto cambia cómo hay que leer los experimentos 147 a 152.** Sus comparaciones valen, porque los dos lados duraban lo mismo. Las cifras sueltas de en cuántos mundos gana la mezcla dependen de cuándo se mire.

**Lo que no prueba:**

- Dónde se para. Entre los 64.000 y los 72.000 ticks todavía ganó 12 mundos y perdió 2.
- Que siga así si a los parásitos les cuesta ser agresivos. Aquí empeoran sin freno.
