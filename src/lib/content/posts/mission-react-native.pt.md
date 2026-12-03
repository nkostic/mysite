---
title: Missão React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover lead="Três plataformas." accent="Uma" rest="equipe." end="Uma plataforma" />

Há oito meses entrei na [Neo Financial](https://www.neofinancial.com/) com uma missão clara: uma nova plataforma. Uma só base de código para nossos apps web e mobile e uma só equipe de engenharia que avança junta. Olhando para trás, a quantidade de trabalho que entregamos nesse tempo seria impensável poucos anos atrás.

Esta é a história de como fizemos isso, do que mudou pelo caminho e um agradecimento às pessoas que tornaram tudo possível.

## Os modelos avançaram tão rápido quanto nós

O momento importou. Cerca de uma semana depois que comecei, a Anthropic lançou o Claude Sonnet 4.5. No fim de novembro já tínhamos o Gemini 3, do Google, e o Claude Opus 4.5, e os modelos Codex da OpenAI melhoravam a cada versão. O Claude Opus 4.6 chegou em fevereiro e o Opus 4.7 em abril. Cada versão elevava o nível do que uma única pessoa conseguia fazer em um dia.

Ferramentas mais rápidas não tornaram o trabalho mais simples. Elas trouxeram novas perguntas para todas as partes da organização: como revisar um código que você não digitou, como proteger os dados dos clientes e como compartilhar o que funciona para que a equipe inteira se beneficie, e não só alguns pioneiros. Em uma fintech regulada, essas perguntas não são opcionais. Nada disso teria sido possível sem as pessoas que enxergaram o potencial cedo e criaram as salvaguardas para usar modelos de IA com segurança.

## Brownfield, não big bang

Não paramos o mundo para reescrever nossos apps. Os clientes os usavam todos os dias, e novas funcionalidades continuavam chegando. Por isso escolhemos a abordagem brownfield: levar o React Native para os apps web, iOS e Android existentes, prová-lo em produção e fazê-lo crescer por dentro. Em menos de quatro meses a plataforma polystack estava no ar, e nenhum dos apps parou de ser publicado.

> Nunca paramos de publicar. O React Native cresceu dentro dos apps que nossos clientes já usavam.

<MigrationPath label="De três bases de código a um React Native compartilhado" native="Código de plataforma (TypeScript, Swift, Kotlin)" rn="React Native compartilhado" names={{ web: "TypeScript", android: "Android", ios: "iOS" }} stages={[
  { title: "Três bases de código", text: "Um app web em TypeScript e React, um app iOS em Swift e um app Android em Kotlin, cada um feito pela sua própria equipe." },
  { title: "Primeiro o React Native", text: "Novas funcionalidades nascem uma só vez como pacotes React Native, e as telas existentes são reconstruídas uma a uma." },
  { title: "Publicado como dependências", text: "Os pacotes chegam à web pelo npm, ao Android como AAR pelo Gradle e ao iOS como XCFramework pelo Swift Package Manager. Todos os apps continuam sendo publicados." },
  { title: "Reconstruir tudo", text: "Versão após versão, mais partes de cada app passam para os pacotes compartilhados, e os apps nativos viram cascas finas." },
]} />

### Primeiro o React Native

Começamos com um workspace de React Native ao lado dos apps existentes. Ali criávamos as novas funcionalidades como pacotes e reconstruíamos em React Native as telas existentes, uma a uma. Cada pacote era escrito uma vez e rodava no iOS, no Android e na web.

### Publicado como dependências

Nenhum app precisou mudar a forma como era compilado para usar os novos pacotes. O app web os pegava do npm. No mobile, empacotamos o React Native como bibliotecas nativas comuns: um AAR publicado para o Gradle no Android e um XCFramework distribuído pelo Swift Package Manager no iOS. Para um engenheiro nativo, o React Native era simplesmente mais uma dependência com um número de versão. Os ciclos de release seguiram em frente, e cada versão trazia um pouco mais de React Native.

É o mesmo modelo que o [guia de brownfield do Expo](https://docs.expo.dev/brownfield/overview/) chama de abordagem isolada. O app hospedeiro usa o React Native como qualquer outra biblioteca, então cada lado pode avançar no seu próprio ritmo.

### Reconstruir tudo

Versão após versão, mais partes de cada app passaram para os pacotes compartilhados. O que ficou nativo foi a moldura: a inicialização do app, a navegação entre o mundo nativo e o do React Native e as integrações com a plataforma que só Swift e Kotlin alcançam. Os apps nativos estavam virando cascas finas em volta do React Native.

## Por que Expo

A adoção gradual é mais difícil do que parece. Foram necessárias muitas ferramentas para que o código nativo e o de React Native convivessem, fossem publicados juntos e testados juntos. Adotar o Expo nos deu boa parte dessas ferramentas e uma experiência de desenvolvimento que tornou o trabalho em todo o stack um prazer, e não um fardo: um grande conjunto de módulos nativos bem mantidos e um caminho claro para escrever os nossos em Swift e Kotlin.

## Três silos, uma equipe

Começamos com três grupos: web, Android e iOS. Cada funcionalidade era construída três vezes, por três equipes, em três cronogramas.

No caminho, esses silos viraram um único grupo de engenharia de experiência. Os engenheiros aprendiam novas linguagens rapidamente. Em uma mesma semana escrevíamos Swift, Kotlin, TypeScript e React Native, e a fronteira entre “desenvolvedor mobile” e “desenvolvedor web” desapareceu.

As ferramentas de IA fizeram uma diferença real aqui. Elas aceleraram o aprendizado de uma linguagem e de uma base de código desconhecidas e deram aos engenheiros confiança para publicar mudanças fora da sua zona de conforto.

Essa jornada nos uniu.

## Publicando mais rápido

A nova plataforma deu resultado onde mais importa: para os nossos clientes.

- **Atualizações over-the-air.** Muitas correções e melhorias chegam aos clientes sem esperar uma versão na loja de apps.
- **Ciclos de release mais rápidos.** Uma só base de código significa um só plano, e as mudanças chegam antes.
- **Uma estratégia de testes melhor.** Investimos em testes end-to-end para avançar mais rápido e com mais confiança.

A plataforma virou uma alavanca. Ela nos permite responder às necessidades dos clientes mais rápido do que nunca.

## Ferramentas, skills e capacitação

Uma grande parte do meu papel era ajudar a engenharia a acompanhar o ritmo da mudança. Criei ferramentas internas, escrevi skills para nossos agentes de programação com IA e conduzi workshops e treinamentos para que as novas práticas se espalhassem pela equipe inteira, em vez de ficarem com poucas pessoas.

## Sobre aqueles memes

As redes sociais estão cheias de memes dizendo que os desenvolvedores logo vão ficar sem emprego. Não acredito nisso. Os modelos de IA tornam pessoas e organizações muito mais eficientes, mas sair de uma fábrica de software tradicional para uma agêntica exige muito trabalho: novas ferramentas, novos hábitos, novas práticas de segurança e muita paciência. Esse trabalho é feito por engenheiros.

## Obrigado

A todos da Neo que fizeram parte dessa jornada, da liderança aos nossos engenheiros júnior: obrigado. Foi um tempo incrível para construir software juntos, no começo de uma nova era da engenharia.

## Uma nova era

Sinto falta dos velhos tempos e fico feliz por ter vivido a época em que escrevíamos cada linha de código nós mesmos. Mas esta nova era traz de volta a empolgação que eu sentia no começo da carreira, quando construir coisas parecia completamente novo.

Missão cumprida. Vamos para a próxima.
