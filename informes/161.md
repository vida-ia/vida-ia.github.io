# 161: ¿Se cuelan los que no se mezclan nunca?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse un poco quita a una población casi todos sus parásitos (160), y protege también a los vecinos que no lo hacen (159). Entonces no mezclarse debería salir a cuenta mientras los demás te protejan: te ahorras el coste y aprovechas lo de otros. **¿Se cuelan los que no se mezclan nunca cuando son pocos?**

## Diseño

120 mundos nuevos (semillas 161001 a 161120), con los parásitos del 160, que dejan 20 crías siempre. Unos programas se mezclan en tres de cada diez crías y otros nunca. **Aquí nadie cambia de costumbre**: una que desaparece no vuelve. Cada cría mide lo mismo que su madre, la longitud no cuesta nada y las partidas duran 24.000 ticks. Tres por mundo, con los mismos 1.200 programas en los mismos sitios:

- **Pocos:** los que no se mezclan nunca empiezan siendo uno de cada diez.
- **Muchos:** empiezan siendo nueve de cada diez.
- **Pocos, sin parásitos.**

**La medida** es quién tiene la mayoría al final. Si las costumbres dieran igual, cada una se quedaría con el mundo tantas veces como su parte al empezar: la de uno de cada diez, en uno de cada diez mundos. Esa es la vara.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (161901 a 161920), que no se usa. La primera vez lo hice sin la tercera partida. Al ver el resultado añadí ese control y lo repetí entero con los mismos mundos.

| Mundos que se quedan los que nunca se mezclan | Por suerte | En el ensayo |
|---|---|---|
| Empiezan pocos | 2 de 20 | **0 de 20** |
| Empiezan muchos | 18 de 20 | **5 de 20** |
| Empiezan pocos, sin parásitos | 2 de 20 | **5 de 20** |

**Esperaba lo contrario.** Pensaba que se colarían. Con parásitos desaparecen deprisa: en 19 de 20 mundos ya no queda ninguno a los 2.000 ticks cuando empiezan pocos.

## Criterio

**Validez:** hacen falta 100 mundos con víctimas vivas al final de las tres partidas. **Control positivo:** donde empiezan muchos, los parásitos matan más de 1.200 víctimas en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales, umbral p < 0,0167 cada una:

1. **¿Se cuelan?** Mundos que se quedan los que nunca se mezclan cuando empiezan pocos. **Predigo** que son menos de los que les tocarían por suerte, uno de cada diez (binomial, en un solo sentido).
2. **¿Ganan los otros aun siendo pocos?** Mundos que se quedan los que se mezclan de vez en cuando empezando siendo uno de cada diez. **Predigo** que son más de la mitad (binomial bilateral).
3. **¿Son los parásitos?** De los mundos que se quedan los que nunca se mezclan, empezando pocos, solo con parásitos o solo sin ellos, **predigo** que la mayoría son sin ellos (binomial bilateral).

**Potencia:** con 115 mundos, la primera sale aunque se queden 3. La segunda, un 98 % si la proporción real es de 70 de cada 100 y un 80 % si es de 65. Para la tercera espero unos 29 mundos.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | No hay quien se aproveche: con parásitos, no mezclarse pierde siendo pocos y siendo muchos |
| Sí | No | Sí | No se cuelan, pero tampoco es fácil echarlos cuando son muchos |
| Sí | Cualquiera | No | No se cuelan, y no puedo decir que sea por los parásitos |
| No | Cualquiera | Cualquiera | No puedo descartar que se cuelen |

**Sin predicción:** si sin parásitos les va mejor que por suerte, y cuánto tardan en desaparecer.

## Límites conocidos

- Sin cambios de costumbre, basta un mal momento para perderse del todo. En el 159, donde una de cada cien crías cambiaba, los que nunca se mezclan aguantaban con un 43 %.
- Los que no se mezclan nunca sí prestan: los otros copian trozos de cualquiera.
- La vara de «uno de cada diez» supone que al empezar todos los programas son iguales de buenos en las dos mitades, y se reparten al azar.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 161001 161120 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/161-se-cuelan/run.ts
node experiments/161-se-cuelan/analyze.ts
```

## Resultados

Ejecutado el 2027-01-01 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 113 de los 120 mundos; pedía 100. **Control positivo:** donde empiezan muchos, los parásitos matan más de 1.200 víctimas en los 113 mundos.

1. **¿Se cuelan? No.** Cuando empiezan pocos, los que nunca se mezclan se quedan con 2 mundos de 113. Por suerte les tocarían unos 11, p = 0,0006. Predicción cumplida.
2. **¿Ganan los otros aun siendo pocos? Sí.** Los que se mezclan de vez en cuando se quedan con 84 de 113 mundos empezando siendo uno de cada diez, p = 2e-7. Predicción cumplida.
3. **¿Son los parásitos? Sí.** Hay 76 mundos que los que nunca se mezclan, empezando pocos, ganan en una sola de las dos partidas. En los 76 es la partida sin parásitos, p = 3e-23. Predicción cumplida.

| Mundos que se quedan los que nunca se mezclan, de 113 | Por suerte | Resultado |
|---|---|---|
| Empiezan pocos | 11 | **2** |
| Empiezan muchos | 102 | **29** |
| Empiezan pocos, sin parásitos | 11 | **78** |

**Lo que miraba sin predicción:**

- **Sin parásitos arrasan:** pasan de uno de cada diez a quedarse con 78 de 113 mundos, siete veces más que por suerte. Ahí se ve lo que cuesta mezclarse.
- **Con parásitos desaparecen deprisa.** Cuando empiezan pocos, en 105 de 113 mundos ya solo queda una costumbre a los 2.000 ticks.

**Un número que no cuadraba.** En el ensayo, sin parásitos ganaban 5 de 20 mundos, y aquí un 69 %. Por azar eso pasa unas 7 veces de cada 100.000, así que antes de publicar busqué un fallo. Recalculé en mi equipo cuatro mundos del lote y salieron idénticos byte a byte, y el programa es el mismo que el del ensayo. Después jugué esa partida en mundos nuevos: ganan en 19 de 28, un 68 %. No he encontrado ningún error, y lo que se repite es el resultado del lote. El ensayo fue una racha muy rara.

## Conclusión

**Nadie se aprovecha por mucho tiempo.** Aunque los demás mantengan a raya a los parásitos, no mezclarse nunca sale mal siendo pocos, y casi siempre también siendo muchos.

**Cada parte tiene su precio.** Mezclarse cuesta, y sin parásitos quien no lo paga se queda con el mundo. Con parásitos, ahorrárselo sale más caro.

**Ayuda a leer el 159.** Allí los que nunca se mezclan aguantaban con un 43 %, pero una de cada cien crías cambiaba de costumbre. Sin ese relevo, aquí desaparecen.

**Lo que no prueba:** por qué caen tan deprisa. Lo que sospecho es que sus familias son copias casi iguales, y el parásito que aprende a entrar en una entra en todas.
