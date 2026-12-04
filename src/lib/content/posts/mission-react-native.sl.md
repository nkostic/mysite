---
title: Misija React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover lead="Tri platforme." accent="Ena" rest="ekipa." end="Ena platforma" />

Pred osmimi meseci sem prišel v [Neo Financial](https://www.neofinancial.com/) z jasno misijo: nova platforma. Ena kodna baza za naše spletne in mobilne aplikacije ter ena inženirska ekipa, ki se premika skupaj. Ko se ozrem nazaj, bi bila količina dela, ki smo ga v tem času opravili, še pred nekaj leti nepredstavljiva.

To je zgodba o tem, kako nam je uspelo, kaj se je med potjo spremenilo, in zahvala ljudem, ki so to omogočili.

## Modeli so napredovali enako hitro kot mi

Trenutek je bil pomemben. Približno teden dni po mojem prihodu je Anthropic izdal Claude Sonnet 4.5. Do konca novembra sta prišla še Googlov Gemini 3 in Claude Opus 4.5, OpenAI-jevi modeli Codex pa so bili z vsako različico boljši. Claude Opus 4.6 je prišel februarja, Opus 4.7 pa aprila. Vsaka različica je dvignila mejo tega, kar lahko en inženir naredi v enem dnevu.

Hitrejša orodja dela niso poenostavila. V vsak del organizacije so prinesla nova vprašanja: kako pregledati kodo, ki je nisi sam natipkal, kako varovati podatke strank in kako deliti tisto, kar deluje, da ima od tega korist vsa ekipa, ne le nekaj zgodnjih navdušencev. V regulirani fintech družbi ta vprašanja niso neobvezna. Nič od tega ne bi bilo mogoče brez ljudi, ki so potencial prepoznali zgodaj in postavili varovala za varno uporabo modelov umetne inteligence.

## Postopoma, ne vse naenkrat

Sveta nismo ustavili, da bi na novo napisali aplikacije. Stranke so jih uporabljale vsak dan, nove funkcionalnosti pa so prihajale ves čas. Zato smo izbrali pristop »brownfield«: React Native vpeljati v obstoječe spletne, iOS in Android aplikacije, ga dokazati v produkciji in ga razvijati od znotraj. V manj kot štirih mesecih je bila polystack platforma postavljena, nobena aplikacija pa ni nikoli prenehala izhajati.

> Nikoli nismo nehali izdajati. React Native je rasel znotraj aplikacij, ki so jih naše stranke že uporabljale.

<MigrationPath label="Od treh kodnih baz do skupnega React Nativa" native="Koda platforme (TypeScript, Swift, Kotlin)" rn="Skupni React Native" names={{ web: "TypeScript", android: "Android", ios: "iOS" }} stages={[
  { title: "Tri kodne baze", text: "Spletna aplikacija v TypeScriptu in Reactu, aplikacija za iOS v Swiftu in aplikacija za Android v Kotlinu, vsako gradi svoja ekipa." },
  { title: "Najprej React Native", text: "Nove funkcionalnosti nastanejo enkrat, kot paketi React Native, obstoječi zasloni pa se drug za drugim zgradijo na novo." },
  { title: "Izdano kot odvisnosti", text: "Paketi pridejo do spleta prek npm, do Androida kot AAR prek Gradla in do iOS kot XCFramework prek Swift Package Managerja. Vsaka aplikacija še naprej izhaja." },
  { title: "Vse na novo", text: "Iz izdaje v izdajo se vse več vsake aplikacije preseli v skupne pakete, nativne aplikacije pa postanejo tanke lupine." },
]} />

### Najprej React Native

Začeli smo z delovnim prostorom React Native ob obstoječih aplikacijah. Tam smo gradili nove funkcionalnosti kot pakete, obstoječe zaslone pa smo drugega za drugim na novo zgradili v React Nativu. Vsak paket je bil napisan enkrat in je deloval na iOS, Androidu in spletu.

### Izdano kot odvisnosti

Nobeni aplikaciji ni bilo treba spremeniti načina gradnje, da bi lahko uporabljala nove pakete. Spletna aplikacija jih je dobila iz npm. Na mobilnih napravah smo React Native zapakirali kot običajne nativne knjižnice: kot AAR, objavljen za Gradle na Androidu, in kot XCFramework, distribuiran prek Swift Package Managerja na iOS. Za nativnega inženirja je bil React Native preprosto še ena odvisnost s številko različice. Cikli izdaj so tekli naprej, vsaka izdaja pa je prinesla malo več React Nativa.

To je isti model, ki ga [Expov vodnik za brownfield](https://docs.expo.dev/brownfield/overview/) imenuje izolirani pristop. Gostiteljska aplikacija uporablja React Native kot katero koli drugo knjižnico, zato se lahko vsaka stran premika s svojim tempom.

### Vse na novo

Iz izdaje v izdajo se je vse več vsake aplikacije preselilo v skupne pakete. Nativni je ostal okvir: zagon aplikacije, navigacija med nativnim svetom in svetom React Nativa ter integracije s platformo, do katerih sežeta samo Swift in Kotlin. Nativne aplikacije so postajale tanke lupine okoli React Nativa.

## Zakaj Expo

Postopno uvajanje je težje, kot se sliši. Potrebovali smo veliko orodij, da sta nativna koda in koda React Native lahko živeli druga ob drugi, se skupaj izdajali in skupaj testirali. Uvedba Expa nam je dala velik del teh orodij in razvijalsko izkušnjo, zaradi katere je bilo delo prek celotnega sklada užitek namesto muke: velik nabor dobro vzdrževanih nativnih modulov in jasen način, kako napisati svoje v Swiftu in Kotlinu.

## Trije silosi, ena ekipa

Začeli smo s tremi skupinami: splet, Android in iOS. Vsaka funkcionalnost je bila zgrajena trikrat, v treh ekipah, po treh različnih urnikih.

Med potjo so ti silosi postali ena skupina za inženiring uporabniške izkušnje. Inženirji so se hitro učili novih jezikov. V istem tednu smo pisali Swift, Kotlin, TypeScript in React Native, meja med »mobilnim« in »spletnim« razvijalcem pa je izginila.

Pri tem so orodja umetne inteligence naredila resnično razliko. Pospešila so učenje neznanega jezika in kodne baze ter inženirjem dala samozavest, da izdajajo spremembe tudi zunaj svojega območja udobja.

Ta pot nas je povezala.

## Hitrejše izdaje

Nova platforma se je obrestovala tam, kjer je najpomembneje: pri naših strankah.

- **Posodobitve po zraku (OTA).** Številni popravki in izboljšave pridejo do strank, ne da bi čakali na izdajo v trgovini z aplikacijami.
- **Hitrejši cikli izdaj.** Ena kodna baza pomeni en načrt, spremembe pa pridejo prej.
- **Boljša strategija testiranja.** Vložili smo v teste od začetka do konca (end-to-end), da smo lahko napredovali hitreje in z več zaupanja.

Platforma je postala gonilo. Omogoča nam, da se na potrebe strank odzovemo hitreje kot kdaj koli prej.

## Orodja, veščine in učenje

Velik del moje vloge je bil pomagati inženirjem, da sledijo tempu sprememb. Gradil sem interna orodja, pisal veščine (skills) za naše agente za programiranje z umetno inteligenco ter vodil delavnice in usposabljanja, da so se nove prakse razširile na vso ekipo in niso ostale pri peščici ljudi.

## O tistih memih

Družbena omrežja so polna memov, da bodo razvijalci kmalu brez dela. Ne verjamem v to. Modeli umetne inteligence posameznike in organizacije naredijo veliko učinkovitejše, toda prehod iz tradicionalne »tovarne programske opreme« v agentsko zahteva ogromno dela: nova orodja, nove navade, nove varnostne prakse in veliko potrpežljivosti. To delo opravijo inženirji.

## Hvala

Vsem pri Neu, ki ste bili del te poti, od vodstva do naših mlajših inženirjev: hvala. Bil je izjemen čas za skupno gradnjo programske opreme, na začetku novega obdobja inženirstva.

## Novo obdobje

Pogrešam stare čase in vesel sem, da sem bil del obdobja, ko smo vsako vrstico kode napisali sami. A to novo obdobje vrača navdušenje, ki sem ga čutil na začetku kariere, ko se je ustvarjanje stvari zdelo povsem novo.

Misija izpolnjena. Gremo naprej.
