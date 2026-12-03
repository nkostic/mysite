---
title: Mission React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover lead="Drei Plattformen." accent="Ein" rest="Team." end="Eine Plattform" />

Vor acht Monaten kam ich mit einer klaren Mission zu [Neo Financial](https://www.neofinancial.com/): eine neue Plattform. Eine Codebasis für unsere Web- und Mobile-Apps und ein Engineering-Team, das sich gemeinsam bewegt. Rückblickend wäre das Arbeitspensum, das wir in dieser Zeit geschafft haben, noch vor wenigen Jahren undenkbar gewesen.

Dies ist die Geschichte, wie wir es geschafft haben, was sich unterwegs verändert hat, und ein Dankeschön an die Menschen, die es möglich gemacht haben.

## Die Modelle waren so schnell wie wir

Der Zeitpunkt spielte eine Rolle. Etwa eine Woche nach meinem Start veröffentlichte Anthropic Claude Sonnet 4.5. Ende November kamen Googles Gemini 3 und Claude Opus 4.5 hinzu, und die Codex-Modelle von OpenAI wurden mit jeder Version besser. Claude Opus 4.6 erschien im Februar, Opus 4.7 im April. Jede Version hob die Messlatte dafür an, was eine einzelne Person an einem Tag schaffen kann.

Schnellere Werkzeuge machten die Arbeit nicht einfacher. Sie brachten neue Fragen in jeden Teil der Organisation: wie man Code prüft, den man nicht selbst getippt hat, wie man Kundendaten schützt und wie man teilt, was funktioniert, damit das ganze Team davon profitiert und nicht nur ein paar Early Adopters. In einem regulierten Fintech-Unternehmen sind diese Fragen nicht optional. Nichts davon wäre ohne die Menschen möglich gewesen, die das Potenzial früh erkannt und die Leitplanken für den sicheren Einsatz von KI-Modellen geschaffen haben.

## Brownfield statt Big Bang

Wir haben die Welt nicht angehalten, um unsere Apps neu zu schreiben. Kundinnen und Kunden nutzten sie jeden Tag, und neue Funktionen kamen ständig hinzu. Also wählten wir den Brownfield-Ansatz: React Native in die bestehenden Web-, iOS- und Android-Apps bringen, es in der Produktion beweisen und von innen heraus wachsen lassen. In weniger als vier Monaten stand die Polystack-Plattform, und keine der Apps hat je aufgehört, ausgeliefert zu werden.

> Wir haben nie aufgehört auszuliefern. React Native wuchs in den Apps, die unsere Kundschaft bereits nutzte.

<MigrationPath label="Von drei Codebasen zu gemeinsamem React Native" native="Plattformcode (TypeScript, Swift, Kotlin)" rn="Gemeinsames React Native" names={{ web: "TypeScript", android: "Android", ios: "iOS" }} stages={[
  { title: "Drei Codebasen", text: "Eine Web-App in TypeScript und React, eine iOS-App in Swift und eine Android-App in Kotlin, jede von einem eigenen Team gebaut." },
  { title: "Zuerst React Native", text: "Neue Funktionen entstehen einmal als React-Native-Pakete, und bestehende Screens werden einer nach dem anderen neu gebaut." },
  { title: "Als Abhängigkeiten ausgeliefert", text: "Die Pakete erreichen das Web über npm, Android als AAR über Gradle und iOS als XCFramework über Swift Package Manager. Jede App wird weiter ausgeliefert." },
  { title: "Alles neu bauen", text: "Release für Release wandert mehr von jeder App in die gemeinsamen Pakete, und die nativen Apps werden zu dünnen Hüllen." },
]} />

### Zuerst React Native

Wir begannen mit einem React-Native-Workspace neben den bestehenden Apps. Neue Funktionen entstanden dort als Pakete, und bestehende Screens wurden einer nach dem anderen in React Native neu gebaut. Jedes Paket wurde einmal geschrieben und lief auf iOS, Android und im Web.

### Als Abhängigkeiten ausgeliefert

Keine der Apps musste ihren Build ändern, um die neuen Pakete zu nutzen. Die Web-App bezog sie über npm. Auf Mobilgeräten verpackten wir React Native als gewöhnliche native Bibliotheken: als AAR, veröffentlicht für Gradle auf Android, und als XCFramework, verteilt über Swift Package Manager auf iOS. Für native Entwicklerinnen und Entwickler war React Native einfach eine weitere Abhängigkeit mit einer Versionsnummer. Die Release-Züge liefen weiter, und jedes Release brachte ein wenig mehr React Native mit.

Das ist dasselbe Modell, das der [Brownfield-Leitfaden von Expo](https://docs.expo.dev/brownfield/overview/) den isolierten Ansatz nennt. Die Host-App nutzt React Native wie jede andere Bibliothek, sodass sich beide Seiten in ihrem eigenen Tempo bewegen können.

### Alles neu bauen

Release für Release wanderte mehr von jeder App in die gemeinsamen Pakete. Nativ blieb der Rahmen: der App-Start, die Navigation zwischen der nativen und der React-Native-Welt und die Plattformintegrationen, die nur Swift und Kotlin erreichen. Die nativen Apps wurden zu dünnen Hüllen um React Native.

## Warum Expo

Schrittweise Einführung ist schwieriger, als es klingt. Es brauchte viele Werkzeuge, damit nativer Code und React-Native-Code nebeneinander leben, gemeinsam ausgeliefert und gemeinsam getestet werden konnten. Mit Expo bekamen wir einen Großteil dieser Werkzeuge und eine Developer Experience, die die Arbeit über den ganzen Stack hinweg zur Freude statt zur Last machte: viele gut gepflegte native Module und einen klaren Weg, eigene in Swift und Kotlin zu schreiben.

## Drei Silos, ein Team

Wir begannen mit drei Gruppen: Web, Android und iOS. Jede Funktion wurde dreimal gebaut, von drei Teams, nach drei Zeitplänen.

Unterwegs wurden diese Silos zu einer gemeinsamen Experience-Engineering-Gruppe. Die Leute lernten neue Sprachen schnell. In einer einzigen Woche schrieben wir Swift, Kotlin, TypeScript und React Native, und die Grenze zwischen „Mobile-Entwickler“ und „Web-Entwickler“ verschwand.

KI-Werkzeuge machten hier einen echten Unterschied. Sie beschleunigten das Lernen einer unbekannten Sprache und Codebasis und gaben allen das Selbstvertrauen, Änderungen auch außerhalb ihrer Komfortzone auszuliefern.

Dieser Weg hat uns zusammengeschweißt.

## Schneller ausliefern

Die neue Plattform hat sich dort ausgezahlt, wo es am meisten zählt: bei unseren Kundinnen und Kunden.

- **Over-the-Air-Updates.** Viele Korrekturen und Verbesserungen erreichen die Kundschaft, ohne auf ein Release im App Store zu warten.
- **Schnellere Release-Züge.** Eine Codebasis bedeutet einen Plan, und Änderungen kommen früher an.
- **Eine bessere Teststrategie.** Wir haben in End-to-End-Tests investiert und konnten so schneller und mit mehr Sicherheit vorankommen.

Die Plattform wurde zum Wegbereiter. Sie lässt uns schneller als je zuvor auf die Bedürfnisse unserer Kundschaft reagieren.

## Werkzeuge, Skills und Weiterbildung

Ein großer Teil meiner Rolle bestand darin, dem Engineering zu helfen, mit dem Tempo der Veränderung Schritt zu halten. Ich habe interne Werkzeuge gebaut, Skills für unsere KI-Coding-Agenten geschrieben und Workshops und Schulungen gehalten, damit sich neue Praktiken im ganzen Team verbreiteten, statt bei wenigen Leuten zu bleiben.

## Über diese Memes

Soziale Netzwerke sind voller Memes, nach denen Entwicklerinnen und Entwickler bald arbeitslos sein werden. Ich glaube das nicht. KI-Modelle machen Einzelne und Organisationen deutlich effizienter, aber der Weg von einer traditionellen Softwarefabrik zu einer agentischen erfordert viel Arbeit: neue Werkzeuge, neue Gewohnheiten, neue Sicherheitspraktiken und viel Geduld. Diese Arbeit machen Engineers.

## Danke

An alle bei Neo, die Teil dieses Weges waren, von der Führung bis zu unseren Junior-Engineers: Danke. Es war eine großartige Zeit, gemeinsam Software zu bauen, am Beginn einer neuen Ära des Engineerings.

## Eine neue Ära

Ich vermisse die alten Zeiten, und ich bin froh, dass ich die Ära erlebt habe, in der wir jede Zeile Code selbst geschrieben haben. Aber diese neue Ära bringt die Begeisterung zurück, die ich zu Beginn meiner Laufbahn gespürt habe, als sich das Bauen von Dingen ganz neu anfühlte.

Mission erfüllt. Auf zur nächsten.
