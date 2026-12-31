# 127: ¿Van los parásitos un paso por detrás?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Los parásitos aprenden los programas en los que entran, y los programas cambian. ¿Quién va por delante? En biología se mira con una máquina del tiempo: se enfrenta a los parásitos de un momento con los anfitriones de antes, de entonces y de después. Si los anfitriones huyen de ellos, a los parásitos les irá mejor contra el pasado reciente que contra el presente. Es una de las huellas de la Reina Roja: correr para quedarse en el mismo sitio.

## Diseño

300 mundos nuevos (semillas 127001 a 127300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas siembro **tres mundos** iguales de 20.000 ticks, con mutación, sin el escalón en lo que cuesta vivir y con los parásitos agresivos del 112:

- **Un solo padre.**
- **Mezclándose** en cada cría.
- **Un solo padre, con parásitos que no matan.** Entran, se crían y aprenden igual, pero el programa sigue vivo.

De los 10.000 a los 20.000 ticks guardo cada 250 una muestra de 200 programas y 200 parásitos. Después calculo con qué facilidad entraría un parásito de un momento en un programa de otro, desde 5.000 ticks antes hasta 5.000 después. Es un cálculo aparte: no cambia lo que pasa en el mundo.

**Por qué los que no matan:** los programas cambian solos con el tiempo. Si cualquier parásito fuera por detrás, no haría falta que nadie huyera.

## Qué he visto antes de lanzar

30 mundos de ensayo (127901 a 127930), que no se usan. En 2 faltó algún mundo. De cada mil intentos, cuántos entrarían, mediana de los que hay de cada tipo:

| Contra los programas de | Un padre | Mezclándose | No matan |
|---|---|---|---|
| hace 5.000 ticks | 0,0 | 0,2 | 6,8 |
| hace 500 | **18,7** | 1,1 | 99,3 |
| ahora | **5,6** | 1,5 | 110,7 |
| dentro de 500 | 0,6 | 0,9 | 80,7 |

Entran más fácil en los de hace 500 que en los de ahora en 29 de 29 mundos con un padre, en 10 de 29 mezclándose y en 0 de 30 si no matan.

El control de los que no matan lo añadí después de ver los otros dos tipos.

## Criterio

**Validez:** hacen falta 240 mundos con programas y parásitos vivos hasta el final en los tres tipos. **Control positivo:** la medida nota el paso del tiempo. A los que no matan les va mejor contra los de ahora que contra los de hace 5.000 ticks, con p < 0,05.

Tres pruebas principales, binomiales y bilaterales sobre los mundos, umbral p < 0,0167 cada una:

1. **¿Van por detrás?** Con un padre, mundos en que entrarían más fácil en los programas de hace 500 ticks que en los de ahora. **Predigo** que la mayoría.
2. **¿Es porque los programas huyen?** Mido cuánto les queda ahora de lo que tenían contra los de hace 500 ticks. Mundos en que les queda más a los que no matan que a los que matan. **Predigo** que la mayoría.
3. **¿Mezclarse los deja más lejos?** Mundos en que entrarían más fácil en los de ahora con un padre que mezclándose. **Predigo** que la mayoría.

**Potencia:** con 240 mundos, más del 88 % en cada una si la proporción real es de 62 de cada 100. En el ensayo están cerca de 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Los programas huyen y los parásitos van detrás. Mezclándose huyen más |
| Sí | Sí | No se ve | Van detrás, y no veo que mezclarse ayude en esto |
| Sí | No se ve | Cualquiera | Van detrás, pero puede ser solo que los programas cambian con el tiempo |
| No se ve | Cualquiera | Cualquiera | No veo que vayan por detrás |

**Secundarias, sin umbral:** si los otros dos tipos van por detrás, si lo de hace 5.000 ticks deja de servir, si el futuro es más difícil que el presente, muertes y longitud.

## Límites conocidos

- **En parte viene de mis reglas:** un parásito aprende copiando a un programa que mata, así que su conocimiento siempre es del pasado. La segunda prueba mira si además los programas se alejan. Los que no matan aprenden igual.
- Cuando no matan, los parásitos llegan al máximo de 20.000 y los programas no se alargan. No solo cambia que maten.
- Que la población vaya por delante no quiere decir que cada familia lo haga.
- Solo parásitos agresivos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 127001 127300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/127-un-paso-por-detras/run.ts
node experiments/127-un-paso-por-detras/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-31 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 282 mundos; pedía 240. **Control positivo:** a los que no matan les va mejor contra los de ahora que contra los de hace 5.000 ticks en los 282, p = 3e-85.

1. **¿Van por detrás? Sí.** Con un padre, entrarían más fácil en los programas de hace 500 ticks que en los de ahora en 280 de 282 mundos, p = 1e-80. Predicción cumplida.
2. **¿Es porque los programas huyen? Sí.** Contra los de ahora, a los que matan les queda un 30 % de lo que tenían contra los de hace 500 ticks. A los que no matan, un 110 %. Les queda más a los que no matan en 280 de 282, p = 1e-80. Predicción cumplida.
3. **¿Mezclarse los deja más lejos? Sí.** Entrarían más fácil en los de ahora con un padre que mezclándose en los 282, p = 3e-85. Predicción cumplida.

| De cada mil intentos, entrarían (mediana) | Un padre | Mezclándose | No matan |
|---|---|---|---|
| Contra los de hace 5.000 ticks | 0,0 | 0,1 | 7,5 |
| Contra los de hace 500 | **18,6** | 0,7 | 101,6 |
| Contra los de ahora | **5,8** | 1,0 | 112,8 |
| Contra los de dentro de 500 | 0,6 | 0,5 | 88,9 |

Van por detrás en 84 de 282 mundos mezclándose y en 14 de 282 si no matan.

## Conclusión

**Los parásitos corren detrás de los programas y no los alcanzan.** Sirven sobre todo contra lo que había hace un rato. Y lo que valía hace 5.000 ticks ya no vale para nada: los programas no vuelven a donde estaban, al menos en ese tiempo.

**No es solo que el tiempo pase.** Cuando no matan, los parásitos aprenden igual y no se quedan atrás. Los programas se alejan porque quedarse quieto mata.

**Mezclarse cambia la carrera.** Los parásitos apenas pueden entrar en nadie, ni de ahora ni de antes, y ya no se ve ese paso por detrás en la mayoría de los mundos.

**Lo que no prueba:**

- Que los que no matan se diferencien solo en eso. También llegan al máximo de 20.000, y con ellos los programas no se alargan.
- Que pase igual con parásitos más flojos.
- Que los programas no puedan volver a usar algo muy antiguo: solo miro 5.000 ticks atrás.
