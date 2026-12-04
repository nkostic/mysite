---
title: Misión React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover lead="Tres plataformas." accent="Un" rest="equipo." end="Una plataforma" />

Hace ocho meses llegué a [Neo Financial](https://www.neofinancial.com/) con una misión clara: una nueva plataforma. Una sola base de código para nuestras aplicaciones web y móviles, y un solo equipo de ingeniería que avanza unido. Mirando atrás, la cantidad de trabajo que sacamos adelante en ese tiempo habría sido impensable hace solo unos años.

Esta es la historia de cómo lo hicimos, de lo que cambió por el camino y un agradecimiento a las personas que lo hicieron posible.

## Los modelos avanzaron tan rápido como nosotros

El momento importó. Más o menos una semana después de que empezara, Anthropic lanzó Claude Sonnet 4.5. A finales de noviembre ya teníamos Gemini 3 de Google y Claude Opus 4.5, y los modelos Codex de OpenAI mejoraban con cada versión. Claude Opus 4.6 llegó en febrero y Opus 4.7 en abril. Cada versión subía el listón de lo que una sola persona podía hacer en un día.

Unas herramientas más rápidas no hicieron el trabajo más sencillo. Trajeron preguntas nuevas a cada parte de la organización: cómo revisar código que no has escrito tú, cómo proteger los datos de los clientes y cómo compartir lo que funciona para que se beneficie todo el equipo y no solo unos pocos pioneros. En una empresa fintech regulada, esas preguntas no son opcionales. Nada de esto habría sido posible sin las personas que vieron pronto el potencial y pusieron las salvaguardas para usar los modelos de IA de forma segura.

## Brownfield, no big bang

No paramos el mundo para reescribir nuestras aplicaciones. Los clientes las usaban a diario y las funcionalidades nuevas seguían llegando. Así que elegimos el enfoque brownfield: llevar React Native a las aplicaciones web, iOS y Android existentes, demostrarlo en producción y hacerlo crecer desde dentro. En menos de cuatro meses la plataforma polystack estaba en marcha, y ninguna aplicación dejó de publicarse.

> Nunca dejamos de publicar. React Native creció dentro de las aplicaciones que nuestros clientes ya usaban.

<MigrationPath label="De tres bases de código a un React Native compartido" native="Código de plataforma (TypeScript, Swift, Kotlin)" rn="React Native compartido" names={{ web: "TypeScript", android: "Android", ios: "iOS" }} stages={[
  { title: "Tres bases de código", text: "Una aplicación web en TypeScript y React, una aplicación iOS en Swift y una Android en Kotlin, cada una construida por su propio equipo." },
  { title: "Primero React Native", text: "Las funcionalidades nuevas se crean una sola vez como paquetes de React Native y las pantallas existentes se reconstruyen una a una." },
  { title: "Publicado como dependencias", text: "Los paquetes llegan a la web por npm, a Android como AAR mediante Gradle y a iOS como XCFramework mediante Swift Package Manager. Todas las aplicaciones siguen publicándose." },
  { title: "Reconstruirlo todo", text: "Versión tras versión, más partes de cada aplicación pasan a los paquetes compartidos y las aplicaciones nativas se convierten en capas finas." },
]} />

### Primero React Native

Empezamos con un espacio de trabajo de React Native junto a las aplicaciones existentes. Allí creábamos las funcionalidades nuevas como paquetes y reconstruíamos en React Native las pantallas existentes, una a una. Cada paquete se escribía una vez y funcionaba en iOS, Android y la web.

### Publicado como dependencias

Ninguna aplicación tuvo que cambiar su forma de compilarse para usar los paquetes nuevos. La aplicación web los obtenía de npm. En móvil, empaquetamos React Native como bibliotecas nativas corrientes: un AAR publicado para Gradle en Android y un XCFramework distribuido mediante Swift Package Manager en iOS. Para un ingeniero nativo, React Native era simplemente otra dependencia con su número de versión. Los ciclos de publicación siguieron su curso y cada versión traía un poco más de React Native.

Es el mismo modelo que la [guía brownfield de Expo](https://docs.expo.dev/brownfield/overview/) llama enfoque aislado. La aplicación anfitriona consume React Native como cualquier otra biblioteca, así que cada parte puede avanzar a su propio ritmo.

### Reconstruirlo todo

Versión tras versión, más partes de cada aplicación pasaron a los paquetes compartidos. Lo que quedó nativo fue el marco: el arranque de la aplicación, la navegación entre el mundo nativo y el de React Native, y las integraciones con la plataforma a las que solo llegan Swift y Kotlin. Las aplicaciones nativas se fueron convirtiendo en capas finas alrededor de React Native.

## Por qué Expo

La adopción gradual es más difícil de lo que parece. Hicieron falta muchas herramientas para que el código nativo y el de React Native convivieran, se publicaran juntos y se probaran juntos. Adoptar Expo nos dio buena parte de esas herramientas y una experiencia de desarrollo que convirtió el trabajo en todo el stack en un placer y no en una carga: un amplio conjunto de módulos nativos bien mantenidos y una forma clara de escribir los nuestros en Swift y Kotlin.

## Tres silos, un equipo

Empezamos con tres grupos: web, Android e iOS. Cada funcionalidad se construía tres veces, por tres equipos, con tres calendarios.

Por el camino, esos silos se convirtieron en un único grupo de ingeniería de experiencia. Los ingenieros aprendían lenguajes nuevos con rapidez. En una misma semana escribíamos Swift, Kotlin, TypeScript y React Native, y la línea entre un «desarrollador móvil» y un «desarrollador web» se desdibujó.

Las herramientas de IA marcaron aquí una diferencia real. Aceleraron el aprendizaje de un lenguaje y una base de código desconocidos, y dieron a los ingenieros la confianza para publicar cambios fuera de su zona de confort.

El viaje nos unió.

## Publicar más rápido

La nueva plataforma dio frutos donde más importa: para nuestros clientes.

- **Actualizaciones over-the-air.** Muchas correcciones y mejoras llegan a los clientes sin esperar una versión en la tienda de aplicaciones.
- **Ciclos de publicación más rápidos.** Una sola base de código significa un solo plan, y los cambios llegan antes.
- **Una mejor estrategia de pruebas.** Invertimos en pruebas de extremo a extremo para poder avanzar más rápido y con más confianza.

La plataforma se convirtió en un facilitador. Nos permite responder a las necesidades de los clientes más rápido que nunca.

## Herramientas, skills y formación

Una gran parte de mi papel consistía en ayudar a ingeniería a seguir el ritmo del cambio. Creé herramientas internas, escribí skills para nuestros agentes de programación con IA e impartí talleres y formaciones para que las nuevas prácticas se extendieran a todo el equipo en lugar de quedarse en unas pocas personas.

## Sobre esos memes

Las redes sociales están llenas de memes que dicen que los desarrolladores pronto se quedarán sin trabajo. No me lo creo. Los modelos de IA hacen a las personas y a las organizaciones mucho más eficientes, pero pasar de una fábrica de software tradicional a una agéntica exige muchísimo trabajo: herramientas nuevas, hábitos nuevos, prácticas de seguridad nuevas y mucha paciencia. Ese trabajo lo hacen los ingenieros.

## Gracias

A todas las personas de Neo que formaron parte de este viaje, desde la dirección hasta nuestros ingenieros junior: gracias. Fue una época increíble para construir software juntos, al comienzo de una nueva era de la ingeniería.

## Una nueva era

Echo de menos los viejos tiempos y me alegra haber vivido la época en la que escribíamos cada línea de código nosotros mismos. Pero esta nueva era me devuelve la ilusión que sentía al empezar mi carrera, cuando crear cosas parecía completamente nuevo.

Misión cumplida. A por la siguiente.
