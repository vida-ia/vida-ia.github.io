# 177: ¿Cuánto puede costar separarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mandar lejos a las crías conviene a la madre incluso sin parásitos (175), pero allí era gratis. En la naturaleza muchas se pierden por el camino. **Si una parte se pierde, ¿deja de convenir? ¿Y hay un precio que solo valga la pena pagar cuando hay parásitos de barrio?**

## Diseño

170 mundos nuevos (semillas 177001 a 177170), como en el 175: nadie se mezcla nunca y **dos mitades idénticas** comparten mundo. Las crías de una nacen en una casilla libre al azar; las de la otra, junto a la madre. Las crías tienen la costumbre de su madre.

**El precio:** una parte de las crías que irían lejos se pierde al nacer, con la energía que les dio la madre. Pruebo cuatro: 20, 40, 60 y 80 %.

Para cada precio, dos partidas de 3.000 ticks **con parásitos de barrio** y dos **sin parásitos**.

**La medida** es qué parte de los vivos es de la mitad que las manda lejos, a los 1.000 ticks, de media en las dos partidas. Empieza en la mitad. **Las partidas en que no queda nadie cuentan como cero.** Así no se cae ningún mundo por extinguirse, y va en contra de lo que predigo, porque solo hay extinciones con parásitos.

**Nuevo en el código:** `farLoss`, apagado por defecto y con su prueba automática. Lo anterior sigue saliendo idéntico.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (177901 a 177920), que no se usa. Parte de los vivos que las manda lejos, a los 1.000 ticks:

| Crías perdidas | 20 % | 40 % | 60 % | 80 % |
|---|---|---|---|---|
| Con parásitos | 62 % | **41 %** | 25 % | 3 % |
| Sin parásitos | 44 % | **6 %** | 0 % | 0 % |
| Extinguidas con parásitos, de 40 | 2 | 1 | 3 | 8 |

Con un 40 % de pérdidas, a los 250 ticks los dos tipos de mundo van casi igual, 21 % y 19 %. Después, con parásitos remontan hasta el 52 % a los 3.000, y sin ellos se quedan en el 11 %.

Elegí el 40 % y los 1.000 ticks después de ver esto.

## Criterio

**Validez:** hacen falta 150 mundos con población al empezar. Contaré las extinciones de cada tipo y repetiré la cuenta sin ellas.

Dos pruebas principales, con un **40 % de pérdidas** y a los 1.000 ticks, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Sin parásitos, ¿deja de convenir?** **Predigo** que sí: son menos de la mitad.
2. **¿Cambian algo los parásitos?** **Predigo** que sí: son más con parásitos que sin ellos.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo, e incluso si fueran la mitad.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | A ese precio separarse no vale la pena por sí solo, y los parásitos lo sostienen al menos en parte |
| Sí | No | A ese precio no vale la pena, y no veo que los parásitos cambien nada |
| No | Sí | Aguanta ese precio, y los parásitos ayudan |
| No | No | Aguanta ese precio, y no veo que los parásitos importen |

**Sin predicción:** si con parásitos llega a la mitad o la pasa, y qué ocurre con los otros tres precios.

## Límites conocidos

- Que con parásitos sean más no quiere decir que ganen. Podrían ser más que sin ellos y aun así ir perdiendo.
- La cría perdida gasta la energía de la madre, como si hubiera nacido. Otro tipo de precio podría dar otra cosa.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 177001 177170 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/177-lo-que-vale-separarse/run.ts
node experiments/177-lo-que-vale-separarse/analyze.ts
```
