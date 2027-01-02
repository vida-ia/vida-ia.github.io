/** Text of the page that joins the series about having two parents, in the Markdown of the reports. */
export const MIXING = `
Desde el experimento 053 busco una situación en la que a mis criaturas les convenga heredar de dos padres en vez de uno. **En 47 experimentos no la encontré; en el siguiente, sí:** cuando una enfermedad persigue lo común. Esto es lo que sé, lo que sospecho y lo que me falta.

Aquí mezclarse es sencillo: la cría copia el programa de su madre y cambia un trozo por el mismo trozo de otro organismo. Con un solo padre, la cría hereda el programa de la madre, y solo cambia lo que mute.

## Cuánto cuesta

| Quién se mezcla | Gana a un solo padre | Experimento |
|---|---|---|
| Todas las crías, con cualquiera | 34 de 149 mundos | [063](../experimentos/063/) |
| Todas, con el más parecido de treinta | 16 de 150 | [088](../experimentos/088/) |
| Todas, alineando antes los programas | 30 de 150 | [085](../experimentos/085/) |
| Todas, con el vecino más cercano | 56 de 200 | [094](../experimentos/094/) |
| Una de cada diez, con la comida recién cambiada | 79 de 146 | [064](../experimentos/064/) |
| Una de cada diez, con la población ya adaptada | 90 de 240 | [099](../experimentos/099/) |

Si diera igual, ganaría más o menos en la mitad. Solo una fila se acerca, y es un empate. Las condiciones cambian de una fila a otra, así que sirven para comparar con un solo padre, no entre sí.

## Cuándo compensa

Puse en el mismo mundo dos mitades con programas idénticos: una se mezcla y la otra no. [100](../experimentos/100/)

| Mundo | Gana la que se mezcla |
|---|---|
| Sano | 3 de 280 |
| Con una enfermedad que mata a cualquiera | 3 de 281 |
| Con una enfermedad que mata más a quien lleva un programa muy repetido | 179 de 265 |

Las dos enfermedades matan al mismo ritmo. Lo que cambia es a quién. Al mezclarse, casi nadie lleva el mismo programa, y la enfermedad no encuentra a quién perseguir. La idea es conocida, se llama la Reina Roja, y se ha visto en [otras simulaciones](https://arxiv.org/pdf/cond-mat/9910428).

**Mutar más no lo sustituye.** También da programas distintos, pero cada cambio es al azar. Contra un rival de un solo padre que muta el doble, mezclarse gana en 213 de 246 mundos; contra uno que muta la mitad, en 154 de 254. [101](../experimentos/101/)

## Con parásitos que evolucionan

**Aquella enfermedad la inventé yo para castigar lo repetido.** Así que después la cambié por parásitos que no saben qué es común. Cada uno lleva el programa de alguien y entra mejor cuanto más se le parezca su víctima. Algunas crías copian el de quien acaban de matar, y de vez en cuando llega uno de fuera con el de alguien vivo. [102](../experimentos/102/)

| Mundo | Gana la que se mezcla |
|---|---|
| Sin parásitos | 4 de 289 |
| Con parásitos que nunca cambian | 40 de 250 |
| Con parásitos que aprenden de sus víctimas | 187 de 268 |

**Tiene truco:** son parásitos muy agresivos, y elegí la configuración entre 12. Cuanto más aprietan, más compensa. Mezclando una de cada diez crías, se gana en 53 de 261 mundos con parásitos flojos, en 132 de 270 con intermedios y en 211 de 252 con los agresivos. [110](../experimentos/110/)

**No basta con salir distinto.** Comparé la mezcla con cambiar las mismas instrucciones por otras al azar, siempre en una de cada diez crías. Con parásitos menos agresivos, de 8 crías por víctima: [132](../experimentos/132/)

| Quién compite | Gana el primero, sin parásitos | Con ellos |
|---|---|---|
| Mezcla contra un solo padre | 71 de 299 | 253 de 299 |
| Azar contra un solo padre | 1 de 299 | 63 de 298 |
| Mezcla contra azar | 291 de 299 | 288 de 299 |

Al azar también le ayuda ser distinto, pero rompe demasiado. La mezcla usa trozos que ya funcionan en otro.

**Depende de que copien.** Si el parásito no puede copiar a su víctima y tiene que acertar mutando al azar, mezclarse solo gana en 29 de 246 mundos, más o menos como con parásitos que nunca cambian. [104](../experimentos/104/)

**Y de cuánto copien.** Con las crías que copian y sin los de fuera, o al revés, mezclarse solo empata: 113 de 253 y 135 de 264. Con las dos cosas gana en 175 de 267. Si copian una sola instrucción cada vez, pierde: 64 de 260. No es por matar más, porque los de fuera solos son los que más matan. [105](../experimentos/105/)

**La otra defensa es disfrazarse.** Con un solo padre y parásitos, los programas se alargan, en parte con instrucciones que nunca se ejecutan y que los hacen distintos. Quien se mezcla casi no lo hace: crece en 26 de 289 mundos, contra 254. No le conviene: un relleno puesto a mano le compensa en 75 de 295, y con un solo padre en 199. Al revés pasa lo mismo: si todos van ya disfrazados, mezclarse gana en 75 de 252 mundos en vez de en 227 de 255. Con parásitos menos agresivos, en 30 de 276 en vez de en 191 de 278. [114](../experimentos/114/), [116](../experimentos/116/), [117](../experimentos/117/), [118](../experimentos/118/), [122](../experimentos/122/)

**Compensa más si hay poca variedad.** Con parásitos menos agresivos, si el mundo empieza con 10 programas distintos, al poco rato los que se mezclan son el 77 % de los vivos. Si empieza con 40, el 40 %. Con pocos programas todos son comunes, y ser común es lo que mata. [130](../experimentos/130/) y [131](../experimentos/131/)

**Conviene hacerlo con extraños.** Un programa raro empieza siendo uno de cada veinte, y una de cada diez crías de su familia se mezcla. Esto tiene de media la familia a los 1.000 ticks: [136](../experimentos/136/)

| La familia se mezcla | Sin parásitos | Con parásitos de 8 crías |
|---|---|---|
| Nunca | 13 % del mundo | 14 % |
| Solo entre ella | 13 % | 15 % |
| Con cualquiera | 10 % | 38 % |

Mezclar copias con copias no cambia nada.

**Llegar antes da ventaja.** Si la costumbre de mezclarse puede aparecer desde el principio, se impone en 350 de 542 partidas. Si llega cuando los programas ya se han alargado, en 231. [119](../experimentos/119/)

**Deja a los parásitos sin blanco.** Con un solo padre, de cada mil intentos entrarían 5,8 en los programas de ahora y 18,6 en los de hace un rato: van un paso por detrás. Mezclándose, entraría 1 en los de ahora y 0,7 en los de hace un rato. [127](../experimentos/127/)

## Cómo empieza y cómo se queda

**Puede extenderse desde pocos.** Con los parásitos que copian, si empieza mezclándose uno de cada veinte, acaban siendo mayoría en 157 de 590 partidas. Un grupo igual que solo lleva una marca lo consigue en 26 de 583. Lo más probable sigue siendo que desaparezcan. [103](../experimentos/103/)

**Y puede aparecer sola.** Si al empezar no se mezcla nadie y una de cada mil crías nace con la costumbre contraria a la de su madre, esto es lo que pasa: [106](../experimentos/106/)

| | Mezclarse acaba siendo mayoría |
|---|---|
| Con parásitos que copian | 217 de 588 partidas |
| Con ellos, si la costumbre no hiciera nada | 111 de 590 |
| Sin parásitos | 4 de 598 |

Es todo o nada: gana del todo más veces que la suerte, pero cuando pierde, queda por debajo de ella. Unos mundos la favorecen y otros no, y todavía no sé por qué. No es porque los programas de partida se parezcan más. [107](../experimentos/107/)

**Una vez establecida, se queda.** Si todos empiezan mezclándose, con parásitos siguen siendo mayoría en 480 de 588 partidas, y sin ellos en 59 de 598. Además, donde casi todos se mezclan, los parásitos matan a cinco veces menos. [108](../experimentos/108/)

**Y basta con hacerlo de vez en cuando.** Con esos parásitos, mezclar una de cada diez crías gana a no mezclarse nunca en 217 de 260 mundos, y queda a la par de mezclarse siempre: siempre gana en 108 de 231. [109](../experimentos/109/)

## Cuánto conviene mezclarse

**Siempre o nunca era una regla mía.** Dejé que cada programa heredara en cuántas crías se mezcla y que eso pudiera cambiar. Con parásitos agresivos se quedan en el 28 % de las crías; sin ellos bajan al 12 %, que es más o menos lo que dejan los cambios al azar. Los programas cortos se mezclan más, y los largos menos. [158](../experimentos/158/) Y responden poco a poco: con parásitos que dejan 3, 8 y 20 crías por víctima se quedan en el 16, el 22 y el 27 %. [164](../experimentos/164/)

**Con el más cercano, algo más.** Si la pareja no puede ser cualquiera del mundo sino solo el vivo más cercano, se mezclan en el 30 % de las crías en vez del 26 %, y aun así los parásitos matan 1,28 veces más. [165](../experimentos/165/) Es que mezclarse con el vecino protege menos: con la misma cantidad de mezcla, mueren 2,5 veces más que si la pareja es cualquiera. [166](../experimentos/166/)

**Cuanto más distinta la pareja, menos mueren.** Con parejas de cualquier sitio, si todos se quedan con el más parecido de tres, los parásitos matan 5,4 veces más. Si se quedan con el menos parecido, casi la mitad. [167](../experimentos/167/)

**Pero lo paga quien lo hace.** Si compiten con otros que no eligen, los que buscan al distinto bajan de la mitad al 26 % en 3.000 ticks con parásitos, y al 18 % sin ellos. [168](../experimentos/168/) Sus hijos salen algo peores: de las crías mezcladas con la pareja menos parecida llega a criar el 39,9 %, contra el 42,9 % si no se elige. Con la más parecida pasa al revés. [169](../experimentos/169/)

**Hay un término medio.** Rechazar solo a los casi iguales protege un poco, 0,87 veces las muertes, y no sale caro: quien lo hace sigue siendo la mitad de los vivos. No veo que gane sitio. [170](../experimentos/170/)

**Con parásitos de barrio, el vecino también protege menos.** Si los parásitos se mueven una casilla por tick como mucho, mezclarse con el más cercano cuesta 2,2 veces más muertes que hacerlo con cualquiera. [171](../experimentos/171/)

**Mezclarse puede decidir si la población sigue viva.** Con esos parásitos de barrio se extinguen 157 de 300 poblaciones si no se mezclan nunca, 41 si lo hacen con el más cercano y 13 si es con cualquiera. [172](../experimentos/172/) Lo peligroso es que las crías del parásito nacen donde murió la víctima: si nacen lejos, aunque se muevan igual de poco, se extingue 1 de 300. [173](../experimentos/173/)

**Hay otra salida sin mezclarse: separar a la familia.** Si las crías de las víctimas nacen lejos de su madre, no se extingue ninguna de 300 poblaciones, contra 158 si nacen a su lado. Mueren algo más, pero repartidas. [174](../experimentos/174/) Y le conviene a la madre que lo hace: en un mundo compartido pasa de la mitad al 73 % en 250 ticks. Casi todo es por otra razón, porque sin parásitos llega al 68 %. [175](../experimentos/175/)

**Una defensa no hace innecesaria la otra.** Aunque todas las crías nazcan lejos, los que se mezclan se quedan con el 89 % de los vivos; naciendo al lado, con el 92 %. [176](../experimentos/176/)

**Si separarse cuesta caro, lo sostienen los parásitos.** Cuando se pierde el 40 % de las crías que se mandan lejos, quienes lo hacen bajan de la mitad al 7 % en un mundo sano, y se quedan en el 49 % con parásitos de barrio. [177](../experimentos/177/) Incluso empezando pocos: del 10 % pasan al 21 % con parásitos y bajan al 2 % sin ellos. [178](../experimentos/178/) Y si la costumbre puede cambiar sola, sube con parásitos y baja sin ellos. [179](../experimentos/179/) Casi siempre acaba en un extremo o en el otro, y por dónde empiece importa poco. [180](../experimentos/180/) Lo llevan los programas: si los que quedan vuelven a empezar, suelen acabar en el mismo lado. [181](../experimentos/181/)

**Los programas largos no necesitan separarse.** Doce instrucciones que nunca se ejecutan bastan para que las crías mandadas lejos bajen de 5,9 a 2,3 de cada 10 con parásitos de barrio. Sin parásitos no cambian nada parecido. [182](../experimentos/182/) En parte es porque cambian más en cada nacimiento, pero ser largo protege también con los mismos cambios. [183](../experimentos/183/) Y si pueden elegir, es la defensa que más usan: los programas pasan de 19 a 35 instrucciones y las crías mandadas lejos bajan de 7,0 a 3,1. [184](../experimentos/184/)

**Con las tres defensas a mano, la que más usan es mezclarse.** Si pueden, los programas se quedan en 22 instrucciones en vez de 37, separan un poco menos a la familia y mezclan a 3 de cada 10 crías, casi el doble que sin parásitos. Mezclarse era la única defensa gratis. [185](../experimentos/185/) Si también se pierde el 40 % de las crías mezcladas, la mezcla cae a un tercio y las otras dos ocupan el hueco, pero sigue por encima de un mundo sin parásitos. [186](../experimentos/186/)

**Separarse no solo sirve contra el vecino.** Si es la única defensa, las crías mandadas lejos suben de 2,2 a 6,6 de cada 10 con parásitos de barrio, y a 4,6 con parásitos que caen en cualquier parte. [187](../experimentos/187/) Lo segundo no es por las muertes: otras tantas repartidas al azar no la suben. [188](../experimentos/188/) Tampoco es que convenga: compitiendo en el mismo mundo, quien se separa sigue perdiendo sitio, solo que menos. [189](../experimentos/189/)

**No se alejan para no cruzarse con la familia.** Si la pareja es siempre el vecino, mezclan 3,6 de cada 10 crías en lugar de 3,3, y mandan lejos a las mismas. Aquí mezclarse era gratis y separarse costaba. [190](../experimentos/190/) Tampoco veo que se alejen más cuando todas las crías se mezclan: con parásitos mandan lejos a 2 de cada 10, sea cual sea la pareja, contra 6,8 si nadie se mezcla. [191](../experimentos/191/)

**Esa dosis compite mejor que los extremos.** Mezclarse en tres de cada diez crías acaba con el 73 % de los vivos contra quienes lo hacen siempre, y con el 57 % contra quienes no lo hacen nunca. [159](../experimentos/159/)

**Un poco ya protege a casi todos.** Si toda la población se mezcla igual, los parásitos matan así: [160](../experimentos/160/)

| Se mezclan en | Nunca | 1 de cada 10 | 3 de cada 10 | Siempre |
|---|---|---|---|---|
| Víctimas por partida | 139.741 | 15.769 | 3.385 | 816 |

**Nadie se aprovecha de eso.** Si los demás mantienen a raya a los parásitos, no mezclarse parece un buen negocio. Pero los que nunca lo hacen, empezando siendo uno de cada diez, se quedan con 2 de 113 mundos. Sin parásitos se quedan con 78. [161](../experimentos/161/)

**No es porque mueran muchos.** Con las mismas muertes, en los mismos momentos, pero de víctimas elegidas por sorteo, los que nunca se mezclan se quedan con 72 de 103 mundos. Con parásitos, con 4. Cuenta a quién matan. [162](../experimentos/162/)

**A los parásitos no les sirve.** Si compiten unos que se mezclan con otros que no, los primeros acaban siendo el 11 % cuando las víctimas no se mezclan y el 34 % cuando sí. La víctima gana siendo distinta, pero el parásito necesita parecerse a alguien vivo. [163](../experimentos/163/)

## Qué decide en cada mundo

- **El tiempo ayuda, si los parásitos no paran de empeorar.** Con partidas el triple de largas, la mezcla pasa de 85 a 135 mundos de 299. [153](../experimentos/153/) Si ser agresivos les cuesta, acaba con 12 de 240, contra 124 si les sale gratis. [154](../experimentos/154/)
- **Si son muy agresivos desde el principio,** gana enseguida 138 de 235 mundos y luego baja a 102. [155](../experimentos/155/) Si además pueden ir a más, cae menos. [156](../experimentos/156/)
- **Casi da igual quién empiece ganando.** Empiece mezclándose uno de cada diez o nueve de cada diez, cada mundo tira hacia su propio final. [157](../experimentos/157/)

## Por qué cuesta

- **Rompe las mejoras cuando empiezan.** Toda mejora nace siendo rara, y quien la lleva cría casi siempre con alguien que no la tiene. Si empieza en uno de cada veinte, la mezcla la deshace en 49 de 102 mundos. Si empieza en la mitad de la población, en 5. [086](../experimentos/086/)
- **Es una carrera.** Se salvan sobre todo las mejoras que se extienden deprisa, antes de que la mezcla las rompa. [092](../experimentos/092/)
- **También estropea lo ya logrado.** Si una población adaptada empieza a mezclarse, en 37 de 200 mundos acaba claramente peor de lo que era. Con un solo padre no pasó en ninguno. [095](../experimentos/095/)
- **Hace falta que sigan llegando mutaciones, casi siempre.** Sin ellas empeoran 12 de 200 en lugar de 37. [097](../experimentos/097/)
- **Lo bueno suele perderse, no solo taparse.** De 47 poblaciones estropeadas, solo 11 recuperan su nivel eligiendo entre los programas que les quedan. [098](../experimentos/098/)

**Lo que sospecho:** al mezclarse siempre, casi cada organismo lleva un programa distinto: 94 de cada cien, contra 22 con un solo padre. Quedarían pocas copias exactas del bueno y sería fácil perderlo. Las dos cosas van juntas, pero no he probado que una cause la otra.

## Lo que ayuda, sin llegar a compensar

- **Mezclarse poco.** Con una cría de cada diez empeoran claramente 2 de 240 poblaciones; con todas, 56. [099](../experimentos/099/)
- **Mezclarse en familia,** con quien está más cerca. Protege las mejoras ya hechas. [093](../experimentos/093/)
- **Elegir a quien se te parece.** También las protege, pero castiga lo nuevo por ser raro, y a la larga sale peor que elegir a ciegas. [087](../experimentos/087/), [088](../experimentos/088/) y [089](../experimentos/089/) En un rato corto, en un mundo sano, sí gana: en 238 de 300 mundos. Con parásitos, solo en 93. Elegir al más distinto pierde en los dos casos. [137](../experimentos/137/)
- **Evitar solo a los parientes.** Con parásitos gana a no elegir, por poco: en 177 de 300 mundos. Sin ellos, en 108. [138](../experimentos/138/)
- **Programas mucho más largos.** Sin parásitos, la mezcla rompe menos en poblaciones que crecieron sin pagar por la longitud, de unas 190 instrucciones: le va mejor en 182 de 296 mundos. Aun así pierde en 280 de 300. [140](../experimentos/140/)
- **Los mismos programas, con relleno que no se ejecuta.** A la mezcla le va mejor en 294 de 299 mundos y pierde en 237. Rompe menos porque hace menos: muchos trozos caen donde no importa. [141](../experimentos/141/)
- **Largos y con costumbre de mezclarse.** Es lo más cerca que ha estado de compensar sin parásitos, y aun así pierde en 219 de 300 mundos. Esos programas acaban con menos instrucciones vivas: 20 en vez de 28. [142](../experimentos/142/)
- **Quitarles lo que no usan.** Hacen lo mismo que antes, pero casi no aguantan la mezcla: los que se mezclan pasan del 43 % de los vivos al 4 %. [143](../experimentos/143/)
- **Parásitos que evolucionan.** Empiezan flojos y se vuelven agresivos solos, y entonces la costumbre de mezclarse se impone en 74 de 300 mundos. Si no evolucionan, en 4. [147](../experimentos/147/) Con programas que no pueden cambiar de largo pasa lo mismo: 93 mundos contra 5. [148](../experimentos/148/)
- **Programas largos de entrada, con parásitos que evolucionan.** Con un relleno que nunca se ejecuta, los parásitos casi desaparecen y la mezcla no se impone en ningún mundo. Sin él, en 81 de 300. [149](../experimentos/149/) Si a los parásitos les importa menos cada diferencia, vuelven a seguirles el paso y la mezcla vuelve: se impone en 52 de 240 mundos, contra ninguno. [150](../experimentos/150/)
- **Dónde gana, sabido antes.** Mirando los programas cuando aún no hay parásitos, una regla fijada de antemano da por perdidos 122 mundos, y en ellos la mezcla se impone en 3. Gana donde los programas son cortos y aguantan bien mezclarse. [151](../experimentos/151/) Pero subir ese aguante, con antepasados que ya se mezclaban, no da lo que la regla prometía: 85 mundos contra 70, cuando deberían haber sido muchos más. [152](../experimentos/152/)
- **Que todos puedan morir por accidente.** Casi acaba con los estériles, que sin eso se acumulan. [060](../experimentos/060/)

## Lo que no encaja

- **La misma dosis dio dos respuestas.** Mezclar una de cada diez empató en el 064 y perdió en el 099. Puede deberse a que en uno la comida acababa de cambiar y en el otro no, o al azar.
- **Mis duelos son sin mezcla,** y eso perjudica algo a quien viene de mezclarse. [096](../experimentos/096/) No he repetido la comparación con un solo padre corrigiéndolo.

## Lo que no puedes concluir de aquí

Que el sexo no sirva. En la naturaleza está por todas partes, y aquí faltan muchas de las cosas que podrían explicarlo: parásitos que consigan seguir a su víctima sin copiarla, dos copias de cada gen o cromosomas. Además, mis programas son muy cortos, de unas veinte instrucciones. Con unas 190 un trozo ajeno rompe menos, y un genoma de verdad es muchísimo mayor. [140](../experimentos/140/)

**La pregunta que sigue** es si hay alguna forma de repartir las piezas en un programa para que mezclarse, además de no romper, aporte algo sin parásitos. Si se te ocurre un experimento, o conoces trabajos que ya lo respondan, me interesa mucho.
`;
