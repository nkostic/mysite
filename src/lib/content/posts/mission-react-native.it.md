---
title: Missione React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover lead="Tre piattaforme." accent="Un" rest="solo team." end="Una piattaforma" />

Otto mesi fa sono entrato in [Neo Financial](https://www.neofinancial.com/) con una missione chiara: una nuova piattaforma. Un'unica base di codice per le nostre app web e mobile e un unico team di ingegneria che si muove insieme. Ripensandoci, la quantità di lavoro che abbiamo fatto in quel periodo sarebbe stata impensabile solo pochi anni fa.

Questa è la storia di come ci siamo riusciti, di che cosa è cambiato lungo la strada e un ringraziamento alle persone che l'hanno reso possibile.

## I modelli correvano veloci quanto noi

Il tempismo ha contato. Circa una settimana dopo il mio arrivo, Anthropic ha rilasciato Claude Sonnet 4.5. Entro la fine di novembre erano arrivati Gemini 3 di Google e Claude Opus 4.5, e i modelli Codex di OpenAI miglioravano a ogni versione. Claude Opus 4.6 è arrivato a febbraio e Opus 4.7 ad aprile. Ogni versione alzava l'asticella di ciò che una sola persona poteva fare in un giorno.

Strumenti più veloci non hanno reso il lavoro più semplice. Hanno portato nuove domande in ogni parte dell'organizzazione: come revisionare codice che non hai scritto tu, come proteggere i dati dei clienti e come condividere ciò che funziona perché ne benefici tutto il team e non solo pochi pionieri. In un'azienda fintech regolamentata queste domande non sono facoltative. Niente di tutto questo sarebbe stato possibile senza le persone che hanno visto presto il potenziale e hanno messo le protezioni necessarie per usare i modelli di IA in sicurezza.

## Brownfield, non big bang

Non abbiamo fermato il mondo per riscrivere le nostre app. I clienti le usavano ogni giorno e le nuove funzionalità continuavano ad arrivare. Così abbiamo scelto l'approccio brownfield: portare React Native nelle app web, iOS e Android esistenti, dimostrarne il valore in produzione e farlo crescere dall'interno. In meno di quattro mesi la piattaforma polystack era pronta, e nessuna app ha mai smesso di essere rilasciata.

> Non abbiamo mai smesso di rilasciare. React Native è cresciuto dentro le app che i nostri clienti usavano già.

<MigrationPath label="Da tre basi di codice a React Native condiviso" native="Codice di piattaforma (TypeScript, Swift, Kotlin)" rn="React Native condiviso" names={{ web: "TypeScript", android: "Android", ios: "iOS" }} stages={[
  { title: "Tre basi di codice", text: "Un'app web in TypeScript e React, un'app iOS in Swift e un'app Android in Kotlin, ognuna sviluppata dal proprio team." },
  { title: "Prima React Native", text: "Le nuove funzionalità nascono una sola volta come pacchetti React Native e le schermate esistenti vengono ricostruite una alla volta." },
  { title: "Rilasciato come dipendenze", text: "I pacchetti arrivano al web tramite npm, ad Android come AAR tramite Gradle e a iOS come XCFramework tramite Swift Package Manager. Ogni app continua a essere rilasciata." },
  { title: "Ricostruire tutto", text: "Versione dopo versione, una parte sempre maggiore di ogni app passa ai pacchetti condivisi e le app native diventano gusci sottili." },
]} />

### Prima React Native

Abbiamo iniziato con un workspace React Native accanto alle app esistenti. Lì creavamo le nuove funzionalità come pacchetti e ricostruivamo in React Native le schermate esistenti, una alla volta. Ogni pacchetto veniva scritto una volta e funzionava su iOS, Android e web.

### Rilasciato come dipendenze

Nessuna app ha dovuto cambiare il proprio modo di compilare per usare i nuovi pacchetti. L'app web li prendeva da npm. Su mobile abbiamo impacchettato React Native come normali librerie native: un AAR pubblicato per Gradle su Android e un XCFramework distribuito tramite Swift Package Manager su iOS. Per uno sviluppatore nativo, React Native era semplicemente un'altra dipendenza con un numero di versione. I cicli di rilascio sono andati avanti e ogni versione portava con sé un po' più di React Native.

È lo stesso modello che la [guida brownfield di Expo](https://docs.expo.dev/brownfield/overview/) chiama approccio isolato. L'app host usa React Native come qualsiasi altra libreria, così ciascuna parte può muoversi al proprio ritmo.

### Ricostruire tutto

Versione dopo versione, una parte sempre maggiore di ogni app è passata ai pacchetti condivisi. A restare nativa è stata la cornice: l'avvio dell'app, la navigazione tra il mondo nativo e quello React Native e le integrazioni con la piattaforma che solo Swift e Kotlin possono raggiungere. Le app native stavano diventando gusci sottili attorno a React Native.

## Perché Expo

L'adozione graduale è più difficile di quanto sembri. Servivano molti strumenti perché il codice nativo e quello React Native convivessero, venissero rilasciati insieme e testati insieme. Adottare Expo ci ha dato gran parte di quegli strumenti e un'esperienza di sviluppo che ha reso il lavoro su tutto lo stack un piacere anziché una fatica: un ampio insieme di moduli nativi ben mantenuti e un modo chiaro per scrivere i nostri in Swift e Kotlin.

## Tre silos, un solo team

Siamo partiti con tre gruppi: web, Android e iOS. Ogni funzionalità veniva sviluppata tre volte, da tre team, con tre calendari.

Lungo la strada quei silos sono diventati un unico gruppo di experience engineering. Gli ingegneri imparavano in fretta nuovi linguaggi. Nella stessa settimana scrivevamo Swift, Kotlin, TypeScript e React Native, e il confine tra «sviluppatore mobile» e «sviluppatore web» è svanito.

Qui gli strumenti di IA hanno fatto davvero la differenza. Hanno accelerato l'apprendimento di un linguaggio e di una base di codice sconosciuti e hanno dato agli ingegneri la fiducia per rilasciare modifiche fuori dalla loro zona di comfort.

Questo percorso ci ha uniti.

## Rilasci più rapidi

La nuova piattaforma ha dato i suoi frutti dove conta di più: per i nostri clienti.

- **Aggiornamenti over-the-air.** Molte correzioni e migliorie raggiungono i clienti senza attendere un rilascio sull'app store.
- **Cicli di rilascio più rapidi.** Un'unica base di codice significa un unico piano, e le modifiche arrivano prima.
- **Una strategia di test migliore.** Abbiamo investito nei test end-to-end per muoverci più in fretta e con più sicurezza.

La piattaforma è diventata un fattore abilitante. Ci permette di rispondere alle esigenze dei clienti più rapidamente che mai.

## Strumenti, skill e formazione

Gran parte del mio ruolo consisteva nell'aiutare l'ingegneria a tenere il passo con il cambiamento. Ho creato strumenti interni, scritto skill per i nostri agenti di programmazione con IA e tenuto workshop e corsi di formazione, perché le nuove pratiche si diffondessero in tutto il team anziché restare a poche persone.

## A proposito di quei meme

I social sono pieni di meme secondo cui gli sviluppatori presto resteranno senza lavoro. Non ci credo. I modelli di IA rendono le persone e le organizzazioni molto più efficienti, ma passare da una fabbrica del software tradizionale a una agentica richiede moltissimo lavoro: nuovi strumenti, nuove abitudini, nuove pratiche di sicurezza e tanta pazienza. Quel lavoro lo fanno gli ingegneri.

## Grazie

A tutti in Neo che hanno fatto parte di questo percorso, dalla dirigenza ai nostri ingegneri junior: grazie. È stato un periodo straordinario per costruire software insieme, all'inizio di una nuova era dell'ingegneria.

## Una nuova era

Mi mancano i vecchi tempi e sono contento di aver fatto parte dell'epoca in cui scrivevamo da soli ogni riga di codice. Ma questa nuova era mi restituisce l'entusiasmo che provavo all'inizio della mia carriera, quando costruire cose sembrava del tutto nuovo.

Missione compiuta. Avanti con la prossima.
