---
title: SSAI en streaming de vídeo en directo
date: 2025-09-20
---

<script>
  import SsaiCover from "$lib/covers/SsaiCover.svelte";
</script>

<SsaiCover lead="Cada pausa," accent="su propia" rest="audiencia." live="En directo" adLabel="Pausa publicitaria" />

Mañana empiezo un nuevo capítulo. Antes, quiero mirar atrás a mi tiempo en [Lumenalta](https://lumenalta.com/) y al proyecto del que más aprendí: la inserción de anuncios en el servidor para retransmisiones deportivas en directo.

## En remoto, mucho antes de que fuera lo normal

Lumenalta, conocida como Clevertech hasta 2024, trabaja totalmente en remoto desde su fundación en 2000, dos décadas antes de que la pandemia generalizara el trabajo remoto. Esa experiencia se nota en todo: en cómo se comunican los equipos, cómo se construye la confianza y cómo crecen las personas.

Nunca conocí en persona a ningún compañero y, aun así, los lazos que creamos fueron fuertes. La gente es realmente increíble, desde el CEO hasta los coaches, los ingenieros y los responsables. Me gustaban especialmente las formaciones. La idea de que todo el mundo es líder las atraviesa todas, y jugar juntos a Factorio en una formación de liderazgo es un recuerdo que guardaré.

A lo largo de los años trabajé en muchos proyectos y ayudé a distintas empresas a alcanzar sus objetivos. Aquel en el que pasé más tiempo, y del que más aprendí, fue un servidor de anuncios.

## Un servidor de anuncios desde cero

Nuestro cliente era un gran servicio estadounidense de streaming deportivo, en aquel momento el segundo canal más visto en Roku. Construimos su servidor de anuncios desde cero para que cada pausa publicitaria de un partido en directo fuera una experiencia personalizada para cada espectador.

AWS fue nuestro caballo de batalla, con [AWS Elemental MediaTailor](https://aws.amazon.com/mediatailor/) en el centro, y escribimos en Go el servicio que decidía los anuncios.

## Qué es SSAI

Con la inserción de anuncios tradicional, en el cliente, el reproductor de vídeo hace el trabajo. Cuando llega una pausa, el reproductor detiene el stream, pide un anuncio a un servidor de anuncios y lo reproduce desde otra fuente. Eso suele significar cargas, anuncios bloqueados por bloqueadores y una experiencia distinta en cada dispositivo.

La inserción de anuncios en el servidor (SSAI), también llamada ad stitching, traslada ese trabajo al servidor. Los anuncios se cosen dentro del propio stream de vídeo, de modo que el espectador recibe un stream continuo. Los anuncios se reproducen con la misma fluidez que el partido, se ven igual en un Roku, una smart TV o un teléfono, y son mucho más difíciles de bloquear.

Con MediaTailor, una pausa en directo funciona así:

1. **Se marca la pausa.** El codificador en directo marca cada pausa publicitaria del stream con una señal, normalmente un marcador SCTE-35.
2. **Cada espectador tiene su sesión.** El reproductor solicita el stream a través de MediaTailor, que crea para cada espectador una sesión y un manifiesto propios, es decir, la lista de reproducción de los segmentos de vídeo.
3. **El servidor de anuncios decide.** Cuando se acerca una pausa, MediaTailor llama al servidor de decisión de anuncios con los datos de la sesión. El nuestro era el servicio en Go que construimos.
4. **La respuesta llega en VAST.** El servidor de anuncios responde con un documento VAST, el formato XML estándar que enumera los anuncios que llenan la pausa.
5. **Se cosen los anuncios.** MediaTailor prepara los anuncios para el streaming y reescribe el manifiesto de ese espectador para que los segmentos publicitarios queden entre los segmentos del partido. También informa de qué anuncios se vieron.

Si el servidor de anuncios es demasiado lento o no devuelve nada, MediaTailor recurre a una pantalla de relleno, así que el stream nunca se corta. Por eso la velocidad es un requisito innegociable.

## Pujas en tiempo real en un abrir y cerrar de ojos

Muchos de los anuncios de una pausa no están contratados de antemano. Se venden en una subasta que transcurre mientras el espectador mira. Eso es la puja en tiempo real (RTB):

1. **El editor ofrece el espacio.** Una plataforma del lado de la oferta (SSP) representa al editor, en nuestro caso el servicio de streaming. Envía una solicitud de puja, normalmente en formato OpenRTB, que describe la oportunidad: la duración de la pausa, el contenido, el dispositivo y la región.
2. **Los anunciantes pujan.** Las plataformas del lado de la demanda (DSP) representan a los anunciantes. Cada una decide en una fracción de segundo si la oportunidad encaja con alguna de sus campañas y cuánto pujar.
3. **Gana la mejor puja.** Gana la puja más alta y el anuncio ganador se devuelve como creatividad VAST, listo para coserse en el stream.

Toda la subasta tiene que terminar en mucho menos de un segundo, antes de que empiece la pausa. El deporte en directo lo complica: miles de espectadores llegan a la misma pausa en el mismo instante, y cada uno de ellos es una subasta distinta. Además, una pausa suele llenarse con varios anuncios, lo que se llama un ad pod, y cada pod tiene que respetar reglas, como no mostrar seguidas dos marcas competidoras.

## Trabajar con los gigantes

Para construir nuestra propia red de DSP y SSP, nos integramos con muchas plataformas de oferta y demanda. Eso me dio la oportunidad de trabajar con ingenieros de Google, Amazon y muchas otras empresas que son gigantes en este sector. Aprendí muchísimo de ellos, y del propio problema.

## Gracias

Muchos ingenieros excelentes de todo el mundo trabajaron en los proyectos que dirigí, y siempre recordaré con cariño el tiempo que pasamos juntos.

Muchas gracias a la dirección de Lumenalta, a los ingenieros y a los clientes que confiaron en nosotros para acercarlos a sus objetivos.

Mañana empieza un nuevo capítulo en [Neo Financial](/es/journal/neo/).
