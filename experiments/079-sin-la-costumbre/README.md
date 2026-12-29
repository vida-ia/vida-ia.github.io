# 079: ¿Y si dejan de elegir?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 078, dos familias especialistas dejaban de mezclarse porque cada madre elegía a quien se le parecía. ¿Las separa solo esa costumbre? Si se la quito cuando los genes ya han dejado de cruzar, ¿se deshacen, o ya son demasiado distintas para mezclarse?

## Antecedentes

El 066: tras 40.000 ticks separadas, las crías cruzadas de dos familias eran menos fértiles que las propias. También el 069 y el 078. No he buscado trabajos nuevos para este experimento.

## Diseño

Repito mundos del 078 y sigo desde donde acabaron. Son los 104 donde, con la costumbre traída de casa, se cumplían tres cosas al final:

- las dos mitades estaban vivas;
- venía del otro lado menos de 1 pareja de cada 100;
- seguían siendo dos especialistas, con ventaja en casa de al menos 0,3.

La lista la da `seeds.ts`. El programa comprueba que cada mundo repetido es idéntico al del 078 y se para si no lo es.

Desde ahí, tres versiones de 10.000 ticks con los mismos fundadores. Los cuerpos siguen sin poder cruzar:

- **Con la costumbre:** todo sigue igual.
- **Sin ella:** la pareja es la primera que se encuentra, de cualquiera de las dos mitades.
- **Aparte:** la pareja es siempre de su mitad.

**Las medidas** son dos:

- **Ventaja en casa** al final, como en el 078.
- **Fertilidad de las crías cruzadas,** justo antes de quitar la costumbre: de 300 crías de una fértil de cada familia, cuántas pueden criar. Es la prueba del 066.

## Qué he visto antes de lanzar

- **Diez mundos de ensayo del 077,** que no se usan. Con la costumbre, los diez siguen siendo especialistas. Sin ella, la ventaja cae en los otros nueve medibles, salvo en uno. En el décimo no se pudo medir. Las crías cruzadas fértiles van del 27 al 75 %, y las propias pasan del 95 %.
- **Un mundo de la lista, el 78002,** para comprobar que la repetición sale idéntica. Se conservó igual en las tres versiones. Sigue en la lista.
- La relación entre fertilidad y aguante no se ve clara con tan pocos.

## Criterio

**Validez:** hacen falta 90 mundos con todos los duelos terminados.

Dos pruebas principales, bilaterales, umbral p < 0,025 cada una:

1. **¿Es mayor la ventaja con la costumbre que sin ella?** Binomial sobre los mundos, sin los empates. **Predigo** que sí.
2. **¿Aguantan mejor sin la costumbre las familias cuyas crías cruzadas son menos fértiles?** Correlación de rangos entre la fertilidad de las cruzadas y la ventaja sin la costumbre, con prueba de permutación. **Predigo** que es negativa, con poca confianza.

**Efecto mínimo que me importa:** en la primera, 70 de cada 100 mundos; con 70 mundos sin empate, la potencia es del 88 %. En la segunda, una correlación de 0,35; con 100 mundos, del 86 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Negativa | Las separa la costumbre, y donde ya casi no pueden cruzarse deja de hacer falta |
| Sí | Sin decidir | Las separa la costumbre; no se ve que la mala mezcla las proteja |
| Sí | Positiva | La mala mezcla no protege: hace más daño |
| No | Cualquiera | Ya no hace falta elegir para seguir separadas |

Si una prueba no sale, quedará sin decidir, salvo que la primera pase la de equivalencia (margen de 0,15, p < 0,025).

**Secundarias, sin umbral:** crías cruzadas contra propias, aparte contra con la costumbre, mitades vacías y cuántos quedan vivos.

## Límites conocidos

- Son mundos escogidos: solo los que cerraron la puerta y siguieron siendo especialistas. No dice nada de los demás.
- La segunda prueba es una relación entre mundos, no una causa.
- Quitar la costumbre de golpe a todos es cosa mía.
- La fertilidad se mide con programas solos y sin mutación.

## Ejecución

```sh
node experiments/079-sin-la-costumbre/seeds.ts | xargs -P 6 -L 1 node --max-old-space-size=256 experiments/079-sin-la-costumbre/run.ts
node experiments/079-sin-la-costumbre/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Los 104 mundos repetidos son idénticos a los del 078 y todos son válidos.

1. **La ventaja en casa es mayor con la costumbre que sin ella:** en 75 de 77 mundos sin empate, p = 4e-20. Predicción cumplida.
2. **No se ve que aguanten mejor las que peor se cruzan:** correlación de 0,04 (intervalo del 95 %: de −0,16 a 0,23), p = 0,72. **Predicción no cumplida.** Queda sin decidir, aunque el intervalo deja fuera el efecto que me importaba (−0,35).

| De 104 mundos, 10.000 ticks después | Con la costumbre | Sin ella | Aparte |
|---|---|---|---|
| Ventaja en casa (mediana) | 1,00 | 0,20 | 1,00 |
| Siguen siendo dos especialistas (al menos 0,3) | 102 | 45 | 94 |
| Una mitad vacía | 0 | 16 | 0 |
| Parejas del otro lado (mediana) | 0,1 % | 49 % | 0 % |

**Secundarias, sin umbral:**

- **Las crías cruzadas son menos fértiles que las propias** en 102 de 104 mundos: crían el 60 % contra el 99 % (medianas).
- **Con la costumbre se conservan algo mejor que aparte:** aparte solo es mayor en 11 de 37 mundos sin empate. No lo esperaba y no lo he puesto a prueba.

## Conclusión

**A la mayoría de estas familias las separa la costumbre de elegir, no una incompatibilidad.** Sus crías cruzadas ya salen peor, pero más de la mitad todavía puede criar. En cuanto dejan de elegir, los genes vuelven a cruzar y solo 45 de 104 siguen siendo dos especialistas. En 16, una de las mitades se queda vacía.

Mezclarse peor no parece protegerlas. Una cría cruzada que no puede criar no lleva genes al otro lado, pero también es un parto perdido. Puede que las dos cosas se compensen; no lo he medido.

**Lo que no prueba:**

- Que siempre vaya a hacer falta elegir. Con más tiempo separadas, quizá dejen de poder cruzarse.
- Nada sobre las familias que no llegaron a cerrar la puerta: estos mundos están escogidos.

**Siguiente paso posible:** darles mucho más tiempo con la costumbre y quitársela después. Si aguantan, elegir habrá sido el andamio y no la pared.
