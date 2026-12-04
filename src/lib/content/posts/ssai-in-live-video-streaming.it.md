---
title: SSAI nello streaming video dal vivo
date: 2025-09-20
---

<script>
  import SsaiCover from "$lib/covers/SsaiCover.svelte";
</script>

<SsaiCover lead="Ogni pausa," accent="il suo" rest="pubblico." live="Dal vivo" adLabel="Pausa pubblicitaria" />

Domani inizio un nuovo capitolo. Prima, voglio ripensare al mio periodo in [Lumenalta](https://lumenalta.com/) e al progetto da cui ho imparato di più: l'inserimento pubblicitario lato server per lo streaming sportivo dal vivo.

## Da remoto, molto prima che fosse normale

Lumenalta, nota come Clevertech fino al 2024, lavora completamente da remoto dalla sua fondazione nel 2000, due decenni prima che la pandemia rendesse il lavoro da remoto la normalità. Quell'esperienza si vede in tutto: in come comunicano i team, in come si costruisce la fiducia e in come crescono le persone.

Non ho mai incontrato di persona nessun collega, eppure i legami che abbiamo creato erano forti. Le persone sono davvero straordinarie, dal CEO ai coach, agli ingegneri e ai manager. Amavo soprattutto la formazione. L'idea che ognuno sia un leader le attraversa tutte, e giocare insieme a Factorio durante un corso sulla leadership è un ricordo che custodirò.

Negli anni ho lavorato a molti progetti, aiutando aziende diverse a raggiungere i loro obiettivi. Quello a cui ho dedicato più tempo, e da cui ho imparato di più, è stato un ad server.

## Un ad server da zero

Il nostro cliente era un grande servizio statunitense di streaming sportivo, all'epoca il secondo canale più visto su Roku. Abbiamo costruito il suo ad server da zero, perché ogni pausa pubblicitaria in una partita dal vivo fosse un'esperienza personalizzata per ogni spettatore.

AWS è stato il nostro cavallo di battaglia, con [AWS Elemental MediaTailor](https://aws.amazon.com/mediatailor/) al centro, e abbiamo scritto in Go il servizio che decideva quali annunci mostrare.

## Che cos'è la SSAI

Con l'inserimento pubblicitario tradizionale, lato client, è il video player a fare il lavoro. Quando arriva una pausa, il player interrompe lo stream, chiede un annuncio a un ad server e lo riproduce da un'altra sorgente. Questo spesso significa buffering, annunci bloccati dagli ad blocker e un'esperienza diversa su ogni dispositivo.

L'inserimento pubblicitario lato server (SSAI), detto anche ad stitching, sposta quel lavoro sul server. Gli annunci vengono cuciti nello stream video stesso, così lo spettatore riceve un unico stream continuo. Gli annunci scorrono fluidi come la partita, appaiono uguali su un Roku, una smart TV o un telefono e sono molto più difficili da bloccare.

Con MediaTailor, una pausa dal vivo funziona così:

1. **La pausa viene segnalata.** L'encoder live segnala ogni pausa pubblicitaria nello stream con un cue, di solito un marcatore SCTE-35.
2. **Ogni spettatore ha la sua sessione.** Il player richiede lo stream tramite MediaTailor, che crea per ogni spettatore una sessione e un manifest personali, cioè la playlist dei segmenti video.
3. **L'ad server decide.** Quando arriva una pausa, MediaTailor chiama l'ad decision server con i dettagli della sessione. Il nostro era il servizio in Go che avevamo costruito.
4. **La risposta arriva in VAST.** L'ad server risponde con un documento VAST, il formato XML standard che elenca gli annunci per riempire la pausa.
5. **Gli annunci vengono cuciti.** MediaTailor prepara gli annunci per lo streaming e riscrive il manifest di quello spettatore in modo che i segmenti pubblicitari stiano tra i segmenti della partita. Segnala anche quali annunci sono stati visti.

Se l'ad server è troppo lento o non restituisce nulla, MediaTailor ripiega su una schermata di riempimento, così lo stream non si interrompe mai. Per questo la velocità è un requisito imprescindibile.

## Offerte in tempo reale in un battito di ciglia

Molti degli annunci di una pausa non sono prenotati in anticipo. Vengono venduti in un'asta che si svolge mentre lo spettatore guarda. È il real-time bidding (RTB):

1. **L'editore offre lo spazio.** Una supply-side platform (SSP) rappresenta l'editore, nel nostro caso il servizio di streaming. Invia una richiesta di offerta, di solito in formato OpenRTB, che descrive l'opportunità: la durata della pausa, il contenuto, il dispositivo e la regione.
2. **Gli inserzionisti fanno offerte.** Le demand-side platform (DSP) rappresentano gli inserzionisti. Ognuna decide in una frazione di secondo se l'opportunità si adatta a una delle sue campagne e quanto offrire.
3. **Vince l'offerta migliore.** Vince l'offerta più alta e l'annuncio vincente viene restituito come creatività VAST, pronto per essere cucito nello stream.

L'intera asta deve concludersi in molto meno di un secondo, prima che la pausa inizi. Lo sport dal vivo la rende più difficile: migliaia di spettatori arrivano alla stessa pausa nello stesso istante, e ognuno di loro è un'asta separata. Inoltre una pausa di solito si riempie con più annunci, il cosiddetto ad pod, e ogni pod deve rispettare delle regole, come non mostrare di seguito due marchi concorrenti.

## Lavorare con i giganti

Per costruire la nostra rete di DSP e SSP ci siamo integrati con molte piattaforme di domanda e di offerta. Questo mi ha dato l'occasione di lavorare con ingegneri di Google, Amazon e molte altre aziende che in questo settore sono dei giganti. Ho imparato moltissimo da loro, e dal problema stesso.

## Grazie

Molti ottimi ingegneri da tutto il mondo hanno lavorato ai progetti che ho guidato, e ricorderò sempre con affetto il tempo trascorso insieme.

Un grande grazie alla dirigenza di Lumenalta, agli ingegneri e ai clienti che si sono fidati di noi per avvicinarli ai loro obiettivi.

Domani inizia un nuovo capitolo in [Neo Financial](/it/journal/neo/).
