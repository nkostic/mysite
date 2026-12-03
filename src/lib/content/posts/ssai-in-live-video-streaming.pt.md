---
title: SSAI em streaming de vídeo ao vivo
date: 2025-09-20
---

<script>
  import SsaiCover from "$lib/covers/SsaiCover.svelte";
</script>

<SsaiCover lead="Cada intervalo," accent="o seu" rest="público." live="Ao vivo" adLabel="Intervalo comercial" />

Amanhã começo um novo capítulo. Antes disso, quero olhar para trás, para o meu tempo na [Lumenalta](https://lumenalta.com/) e para o projeto com o qual mais aprendi: a inserção de anúncios no servidor para transmissões esportivas ao vivo.

## Remoto, muito antes de ser normal

A Lumenalta, conhecida como Clevertech até 2024, é totalmente remota desde a sua fundação, em 2000, duas décadas antes de a pandemia tornar o trabalho remoto comum. Essa experiência aparece em tudo: em como as equipes se comunicam, em como a confiança é construída e em como as pessoas crescem.

Nunca conheci pessoalmente nenhum colega e, mesmo assim, os laços que criamos foram fortes. As pessoas são realmente incríveis, do CEO aos coaches, engenheiros e gestores. Eu gostava especialmente dos treinamentos. A ideia de que todo mundo é líder atravessa todos eles, e jogar Factorio juntos em um treinamento de liderança é uma lembrança que vou guardar.

Ao longo dos anos trabalhei em muitos projetos, ajudando empresas diferentes a alcançar seus objetivos. Aquele em que passei mais tempo, e com o qual mais aprendi, foi um ad server.

## Um ad server do zero

Nosso cliente era um grande serviço americano de streaming esportivo, na época o segundo canal mais assistido no Roku. Construímos o ad server dele do zero, para que cada intervalo comercial em um jogo ao vivo fosse uma experiência personalizada para cada espectador.

A AWS foi o nosso burro de carga, com o [AWS Elemental MediaTailor](https://aws.amazon.com/mediatailor/) no centro, e escrevemos em Go o serviço que decidia os anúncios.

## O que é SSAI

Na inserção de anúncios tradicional, no lado do cliente, quem faz o trabalho é o player de vídeo. Quando chega um intervalo, o player pausa o stream, pede um anúncio a um ad server e o reproduz a partir de outra fonte. Isso costuma significar buffering, anúncios barrados por bloqueadores e uma experiência diferente em cada dispositivo.

A inserção de anúncios no servidor (SSAI), também chamada de ad stitching, leva esse trabalho para o servidor. Os anúncios são costurados no próprio stream de vídeo, então o espectador recebe um único stream contínuo. Os anúncios rodam com a mesma fluidez do jogo, aparecem iguais em um Roku, uma smart TV ou um celular e são muito mais difíceis de bloquear.

Com o MediaTailor, um intervalo ao vivo funciona assim:

1. **O intervalo é marcado.** O encoder ao vivo marca cada intervalo comercial no stream com um sinal, geralmente um marcador SCTE-35.
2. **Cada espectador ganha uma sessão.** O player pede o stream pelo MediaTailor, que cria para cada espectador uma sessão e um manifesto próprios, ou seja, a playlist dos segmentos de vídeo.
3. **O ad server decide.** Quando chega um intervalo, o MediaTailor chama o servidor de decisão de anúncios com os dados da sessão. O nosso era o serviço em Go que construímos.
4. **A resposta chega em VAST.** O ad server responde com um documento VAST, o formato XML padrão que lista os anúncios para preencher o intervalo.
5. **Os anúncios são costurados.** O MediaTailor prepara os anúncios para o streaming e reescreve o manifesto daquele espectador para que os segmentos de anúncio fiquem entre os segmentos do jogo. Ele também informa quais anúncios foram vistos.

Se o ad server for lento demais ou não devolver nada, o MediaTailor recorre a uma tela de preenchimento, e o stream nunca cai. Por isso a velocidade é um requisito inegociável.

## Lances em tempo real num piscar de olhos

Muitos dos anúncios de um intervalo não são reservados com antecedência. Eles são vendidos em um leilão que acontece enquanto o espectador assiste. Isso é o real-time bidding (RTB):

1. **O publisher oferece o espaço.** Uma supply-side platform (SSP) representa o publisher, no nosso caso o serviço de streaming. Ela envia uma solicitação de lance, geralmente no formato OpenRTB, descrevendo a oportunidade: a duração do intervalo, o conteúdo, o dispositivo e a região.
2. **Os anunciantes dão lances.** As demand-side platforms (DSPs) representam os anunciantes. Cada uma decide, em uma fração de segundo, se a oportunidade combina com alguma das suas campanhas e quanto oferecer.
3. **O melhor lance vence.** O lance mais alto vence, e o anúncio vencedor volta como um criativo VAST, pronto para ser costurado no stream.

O leilão inteiro precisa terminar em bem menos de um segundo, antes de o intervalo começar. O esporte ao vivo torna isso mais difícil: milhares de espectadores chegam ao mesmo intervalo no mesmo instante, e cada um deles é um leilão separado. Além disso, um intervalo costuma ser preenchido com vários anúncios, o chamado ad pod, e cada pod precisa respeitar regras, como não exibir duas marcas concorrentes em sequência.

## Trabalhando com os gigantes

Para construir nossa própria rede de DSPs e SSPs, integramos muitas plataformas de oferta e demanda. Isso me deu a chance de trabalhar com engenheiros do Google, da Amazon e de muitas outras empresas que são gigantes nessa área. Aprendi muito com eles e com o próprio problema.

## Obrigado

Muitos engenheiros excelentes do mundo todo trabalharam nos projetos que liderei, e sempre vou lembrar com carinho do tempo que passamos juntos.

Um grande obrigado à liderança da Lumenalta, aos engenheiros e aos clientes que confiaram em nós para aproximá-los dos seus objetivos.

Amanhã começa um novo capítulo na [Neo Financial](/pt/journal/neo/).
