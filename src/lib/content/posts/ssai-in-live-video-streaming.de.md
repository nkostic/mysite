---
title: SSAI im Live-Videostreaming
date: 2025-09-20
---

<script>
  import SsaiCover from "$lib/covers/SsaiCover.svelte";
</script>

<SsaiCover lead="Jede Pause," accent="ihr eigenes" rest="Publikum." live="Live" adLabel="Werbepause" />

Morgen beginnt ein neues Kapitel. Vorher möchte ich auf meine Zeit bei [Lumenalta](https://lumenalta.com/) zurückblicken und auf das Projekt, aus dem ich am meisten gelernt habe: serverseitige Werbeeinblendung für Live-Sportstreaming.

## Remote, lange bevor es normal war

Lumenalta, bis 2024 als Clevertech bekannt, arbeitet seit der Gründung im Jahr 2000 vollständig remote, zwei Jahrzehnte bevor die Pandemie Remote-Arbeit zum Normalfall machte. Diese Erfahrung zeigt sich in allem: wie Teams kommunizieren, wie Vertrauen entsteht und wie Menschen wachsen.

Ich habe nie eine Kollegin oder einen Kollegen persönlich getroffen, und doch waren die Verbindungen, die wir aufgebaut haben, stark. Die Menschen sind wirklich großartig, vom CEO über die Coaches bis zu den Engineers und Managern. Besonders mochte ich die Schulungen. Die Idee, dass jede und jeder eine Führungskraft ist, zieht sich durch alle, und gemeinsam in einer Führungsschulung Factorio zu spielen, ist eine Erinnerung, die ich behalten werde.

Über die Jahre habe ich an vielen Projekten gearbeitet und verschiedenen Unternehmen geholfen, ihre Ziele zu erreichen. Das Projekt, an dem ich am längsten gearbeitet und aus dem ich am meisten gelernt habe, war ein Ad-Server.

## Ein Ad-Server von Grund auf

Unser Kunde war ein großer US-Streamingdienst für Sport, damals der zweitmeistgesehene Kanal auf Roku. Wir haben seinen Ad-Server von Grund auf gebaut, damit jede Werbepause in einem Live-Spiel für jede Zuschauerin und jeden Zuschauer individuell sein konnte.

AWS war unser Arbeitspferd, mit [AWS Elemental MediaTailor](https://aws.amazon.com/mediatailor/) im Zentrum, und den Dienst für die Werbeentscheidungen haben wir in Go geschrieben.

## Was SSAI ist

Bei der klassischen, clientseitigen Werbeeinblendung erledigt der Videoplayer die Arbeit. Kommt eine Pause, hält der Player den Stream an, fragt bei einem Ad-Server nach einer Anzeige und spielt sie aus einer anderen Quelle ab. Das bedeutet oft Puffern, von Werbeblockern blockierte Anzeigen und auf jedem Gerät ein anderes Erlebnis.

Serverseitige Werbeeinblendung (SSAI), auch Ad Stitching genannt, verlagert diese Arbeit auf den Server. Die Anzeigen werden direkt in den Videostream eingefügt, sodass das Publikum einen durchgehenden Stream erhält. Die Anzeigen laufen so flüssig wie das Spiel, sehen auf einem Roku, einem Smart-TV oder einem Smartphone gleich aus und sind viel schwerer zu blockieren.

Mit MediaTailor läuft eine Live-Pause so ab:

1. **Die Pause wird markiert.** Der Live-Encoder markiert jede Werbepause im Stream mit einem Cue, meist einem SCTE-35-Marker.
2. **Jede Zuschauerin und jeder Zuschauer bekommt eine Sitzung.** Der Player fordert den Stream über MediaTailor an, das für jede Person eine eigene Sitzung und ein eigenes Manifest erstellt, also die Playlist der Videosegmente.
3. **Der Ad-Server entscheidet.** Wenn eine Pause ansteht, ruft MediaTailor den Ad-Decision-Server mit Angaben zur Sitzung auf. Unserer war der Go-Dienst, den wir gebaut haben.
4. **Die Antwort kommt als VAST.** Der Ad-Server antwortet mit einer VAST-Antwort, dem Standard-XML-Format, das die Anzeigen für die Pause auflistet.
5. **Die Anzeigen werden eingefügt.** MediaTailor bereitet die Anzeigen fürs Streaming vor und schreibt das Manifest dieser Person so um, dass die Werbesegmente zwischen den Spielsegmenten liegen. Außerdem meldet es, welche Anzeigen gesehen wurden.

Ist der Ad-Server zu langsam oder liefert er nichts, greift MediaTailor auf eine Ersatztafel zurück, sodass der Stream nie abbricht. Geschwindigkeit ist deshalb eine harte Anforderung.

## Echtzeitgebote im Handumdrehen

Viele Anzeigen in einer Pause sind nicht im Voraus gebucht. Sie werden in einer Auktion verkauft, die läuft, während das Publikum zuschaut. Das ist Real-Time Bidding (RTB):

1. **Der Publisher bietet den Slot an.** Eine Supply-Side-Plattform (SSP) vertritt den Publisher, in unserem Fall den Streamingdienst. Sie sendet eine Gebotsanfrage, meist im OpenRTB-Format, die die Gelegenheit beschreibt: Länge der Pause, Inhalt, Gerät und Region.
2. **Werbetreibende bieten.** Demand-Side-Plattformen (DSPs) vertreten die Werbetreibenden. Jede entscheidet in Sekundenbruchteilen, ob die Gelegenheit zu einer ihrer Kampagnen passt und wie viel sie bietet.
3. **Das beste Gebot gewinnt.** Das höchste Gebot gewinnt, und die siegreiche Anzeige wird als VAST-Creative zurückgegeben, bereit zum Einfügen in den Stream.

Die ganze Auktion muss in deutlich unter einer Sekunde abgeschlossen sein, bevor die Pause beginnt. Live-Sport macht es schwieriger: Tausende Zuschauer erreichen dieselbe Pause im selben Moment, und jeder von ihnen ist eine eigene Auktion. Hinzu kommt, dass eine Pause meist mit mehreren Anzeigen gefüllt wird, einem sogenannten Ad Pod, und jeder Pod muss Regeln einhalten, etwa dass zwei konkurrierende Marken nicht direkt hintereinander laufen.

## Arbeit mit den Giganten

Um unser eigenes Netzwerk aus DSPs und SSPs aufzubauen, haben wir viele Demand- und Supply-Plattformen angebunden. Dadurch konnte ich mit Engineers von Google, Amazon und vielen anderen Unternehmen arbeiten, die in diesem Bereich Giganten sind. Ich habe viel von ihnen gelernt und vom Problem selbst.

## Danke

Viele großartige Engineers aus aller Welt haben an den Projekten gearbeitet, die ich geleitet habe, und ich werde mich immer gern an unsere gemeinsame Zeit erinnern.

Ein großes Dankeschön an die Führung von Lumenalta, an die Engineers und an die Kunden, die uns vertraut haben, sie ihren Zielen näherzubringen.

Morgen beginnt ein neues Kapitel bei [Neo Financial](/de/journal/neo/).
