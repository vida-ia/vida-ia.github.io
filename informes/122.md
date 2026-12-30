# 122: ¿Sirve el disfraz con parásitos menos agresivos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos muy agresivos, un relleno que no hace nada protege, sobre todo si es distinto en cada programa (114). Y a quien ya lleva el suyo, mezclarse le compensa menos (118). Todo eso lo vi con 20 crías por víctima. El 121 mostró que los programas también se alargan con 8. ¿Siguen valiendo ahí las otras dos cosas?

## Diseño

300 mundos nuevos (semillas 122001 a 122300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas hago duelos de 3.000 ticks, mitad contra mitad, con parásitos que dejan **8 crías** en cada víctima. Cuatro repeticiones de cada duelo. El relleno son 12 instrucciones que nunca se ejecutan, más el salto que las esquiva:

- **Disfraz propio contra común:** todos con un padre. Una mitad lleva un relleno distinto en cada programa y la otra el mismo en todos. Pesan igual.
- **Mezclarse sin relleno:** una mitad se mezcla y la otra no.
- **Mezclarse con relleno propio:** lo mismo, y las dos mitades lo llevan.

Además, tres duelos que no deciden nada principal: propio contra ninguno, propio contra ninguno sin parásitos, y propio contra común con **20 crías**, que es el control.

## Qué he visto antes de lanzar

30 mundos de ensayo (122901 a 122930), que no se usan. Algunos duelos acabaron vacíos:

| Duelo con 8 crías | Gana la primera mitad | Su parte, mediana |
|---|---|---|
| Propio contra común | **20 de 28** | 63 % |
| Mezclarse, sin relleno | 17 de 30 | 63 % |
| Mezclarse, con relleno propio | **3 de 28** | 7 % |
| Propio contra ninguno | 14 de 30 | 36 % |
| Propio contra ninguno, sin parásitos | 0 de 30 | 0 % |

A quien se mezcla le va mejor sin relleno que con el suyo en 20 de 28. El control lo añadí después y solo lo he visto en 8 de esos mundos: 6 de 7, y otro vacío.

## Criterio

**Validez:** hacen falta 240 mundos con los tres duelos principales sin acabar vacíos. **Control positivo:** con 20 crías, el relleno propio gana al común, como en el 114, con p < 0,05. Sin eso, no ver nada con 8 no diría nada.

Dos pruebas principales, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Disfraza el relleno propio?** Mundos en que gana al común. **Predigo** que la mayoría.
2. **¿Le quita sentido a mezclarse?** Mundos en que a los que se mezclan les va mejor sin relleno que con el suyo. **Predigo** que la mayoría.

**Potencia:** con 275 mundos decididos, 96 % si la proporción real es de 62 de cada 100, y 85 % si es de 60.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | El disfraz y su competencia con la mezcla no son cosa solo de parásitos muy agresivos |
| Sí | No se ve | El disfraz protege, pero no veo que compita con la mezcla |
| No se ve | Sí | El relleno estorba a la mezcla, y no puedo decir que sea por disfrazar |
| No se ve | No se ve | Esa parte de la serie solo la he visto con parásitos muy agresivos |

**Secundarias, sin umbral:** si con 8 crías mezclarse gana, si el relleno propio gana a no llevar ninguno, el duelo sin parásitos y las muertes.

## Límites conocidos

- El relleno lo pongo yo. Que los programas acumulen solos un relleno así con 8 crías no lo mira este experimento.
- La segunda prueba no separa el disfraz del peso: el relleno también cuesta, y quizá más a quien se mezcla.
- Solo dos números de crías, 8 y 20.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 122001 122300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/122-disfraz-con-menos/run.ts
node experiments/122-disfraz-con-menos/analyze.ts
```

## Resultados

Ejecutado la noche del 2026-12-30 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 278 mundos; pedía 240. **Control positivo:** con 20 crías, el relleno propio gana al común en 242 de 276, p = 8e-40.

1. **¿Disfraza el relleno propio con 8 crías? Sí.** Gana al común en 207 de 276 mundos, p = 3e-17. Predicción cumplida.
2. **¿Le quita sentido a mezclarse? Sí.** A los que se mezclan les va mejor sin relleno que con el suyo en 227 de 256, p = 3e-39. En los otros 22 empatan. Predicción cumplida.

| Duelo con 8 crías | Gana la primera mitad | Muertes por parásitos, mediana |
|---|---|---|
| Propio contra común | **207 de 276** | 859 |
| Mezclarse, sin relleno | **191 de 278** | 3.091 |
| Mezclarse, con relleno propio | **30 de 276** | 492 |
| Propio contra ninguno | 139 de 278 | 3.499 |
| Propio contra ninguno, sin parásitos | 0 de 278 | 0 |

**El disfraz sale justo a cuenta de lo que cuesta.** Contra no llevar nada gana exactamente la mitad de los mundos. Pero no es un empate en cada uno: en 107 gana con claridad (tres cuartas partes o más) y en 113 pierde igual de claro. Depende del mundo.

## Conclusión

**El disfraz y su competencia con la mezcla no son cosa solo de parásitos muy agresivos.** Con 8 crías por víctima, las dos cosas siguen ahí.

**Lo que cambia es si compensa.** Con 20 crías, llevar relleno propio ganaba a no llevarlo en 200 de 285 mundos (114); con 8, en la mitad. Aun así, sin parásitos pierde siempre, así que algo protege.

**Lo que no prueba:**

- Que el relleno estorbe a la mezcla por disfrazar, y no por su peso.
- Que con 8 crías los programas acumulen ese relleno ellos solos.
- Por qué en unos mundos compensa y en otros no.
