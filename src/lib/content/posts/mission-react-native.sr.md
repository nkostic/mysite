---
title: Misija React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover lead="Tri platforme." accent="Jedan" rest="tim." end="Jedna platforma" />

Pre osam meseci došao sam u [Neo Financial](https://www.neofinancial.com/) sa jasnom misijom: nova platforma. Jedna baza koda za naše veb i mobilne aplikacije i jedan inženjerski tim koji se kreće zajedno. Kad se osvrnem, količina posla koju smo za to vreme uradili bila bi nezamisliva pre samo nekoliko godina.

Ovo je priča o tome kako smo to uradili, šta se usput promenilo, i zahvalnica ljudima koji su to omogućili.

## Modeli su se menjali brzo kao i mi

Trenutak je bio važan. Nedelju dana nakon što sam počeo, Anthropic je objavio Claude Sonnet 4.5. Do kraja novembra stigli su Googleov Gemini 3 i Claude Opus 4.5, a OpenAI-jevi Codex modeli bili su sve bolji sa svakim izdanjem. Claude Opus 4.6 stigao je u februaru, a Opus 4.7 u aprilu. Svako izdanje podizalo je granicu onoga što jedan inženjer može da uradi za dan.

Brži alati nisu učinili posao jednostavnijim. Doneli su nova pitanja svakom delu organizacije: kako pregledati kod koji niste sami otkucali, kako čuvati podatke klijenata i kako podeliti ono što radi da bi koristio ceo tim, a ne samo nekoliko ranih entuzijasta. U regulisanoj fintech kompaniji ta pitanja nisu opciona. Ništa od ovoga ne bi bilo moguće bez ljudi koji su rano videli potencijal i postavili zaštitne mehanizme za bezbedno korišćenje AI modela.

## Postepeno, a ne sve odjednom

Nismo zaustavili svet da bismo prepisali aplikacije. Klijenti su ih koristili svakog dana, a nove funkcionalnosti su stalno stizale. Zato smo izabrali „brownfield” pristup: uvesti React Native u postojeće veb, iOS i Android aplikacije, dokazati ga u produkciji i rasti iznutra. Za manje od četiri meseca polystack platforma je bila postavljena, a nijedna aplikacija nije prestala da se isporučuje.

> Nikada nismo prestali da isporučujemo. React Native je rastao unutar aplikacija koje su naši klijenti već koristili.

<MigrationPath label="Od tri baze koda do zajedničkog React Nativea" native="Kod platforme (veb, Swift, Kotlin)" rn="Zajednički React Native" plannedLabel="Sledeći korak" names={{ web: "Veb", android: "Android", ios: "iOS" }} stages={[
  { title: "Tri baze koda", text: "Veb aplikacija u TypeScriptu i Reactu, iOS aplikacija u Swiftu i Android aplikacija u Kotlinu, svaku gradi poseban tim." },
  { title: "Prvo React Native", text: "Nove funkcionalnosti nastaju jednom, kao React Native paketi, a postojeći ekrani se prepisuju jedan po jedan." },
  { title: "Isporuka kao zavisnosti", text: "Paketi stižu do veba preko npm-a, do Androida kao AAR preko Gradlea, a do iOS-a kao XCFramework preko Swift Package Managera. Svaka aplikacija nastavlja da se isporučuje." },
  { title: "Sve iznova", text: "Izdanje za izdanjem, sve veći deo svake aplikacije prelazi na zajedničke pakete, a nativne aplikacije postaju tanke ljuske." },
  { title: "Sledeće: jedna Expo aplikacija, uz EAS", text: "Plan: preseliti ljuske u jednu Expo aplikaciju za iOS, Android i veb, uz EAS za buildove, ažuriranja preko mreže i slanje u prodavnice.", planned: true },
]} />

### Prvo React Native

Počeli smo sa React Native radnim prostorom pored postojećih aplikacija. Nove funkcionalnosti pravili smo tamo kao pakete, a postojeće ekrane prepisivali smo u React Native, jedan po jedan. Svaki paket napisan je jednom i radio je na iOS-u, Androidu i vebu.

### Isporuka kao zavisnosti

Nijedna aplikacija nije morala da menja način na koji se gradi da bi koristila nove pakete. Veb aplikacija ih je uzimala iz npm-a. Na mobilnim platformama pakovali smo React Native kao obične nativne biblioteke: AAR objavljen za Gradle na Androidu i XCFramework distribuiran preko Swift Package Managera na iOS-u. Za nativnog inženjera, React Native je bio samo još jedna zavisnost sa brojem verzije. Ciklusi izdanja tekli su dalje, a svako izdanje nosilo je malo više React Nativea.

To je isti model koji [Expo vodič za brownfield](https://docs.expo.dev/brownfield/overview/) naziva izolovanim pristupom. Aplikacija domaćin koristi React Native kao bilo koju drugu biblioteku, pa svaka strana može da se kreće svojim tempom.

### Sve iznova

Izdanje za izdanjem, sve veći deo svake aplikacije prelazio je na zajedničke pakete. Nativni je ostao okvir: pokretanje aplikacije, navigacija između nativnog i React Native sveta i integracije sa platformom do kojih mogu da dođu samo Swift i Kotlin. Nativne aplikacije postajale su tanke ljuske oko React Nativea.

### Put napred: Expo i EAS

Kada sam otišao, sledeća faza je već bila jasna. Kada ljuske postanu dovoljno tanke, model se okreće naopačke. Umesto da nativne aplikacije hostuju React Native, jedna [Expo](https://expo.dev/) aplikacija postaje domaćin za iOS, Android i veb, a preostali Swift i Kotlin kod prelazi u nju kao nativni moduli.

Odatle [EAS](https://expo.dev/eas) (Expo Application Services) može da vodi ceo proces isporuke: EAS Build za buildove u oblaku, EAS Update za ažuriranja preko mreže, EAS Submit za prodavnice aplikacija i EAS Workflows da sve to poveže. Otišao sam pre nego što je ta faza počela i radujem se da vidim kako će je tim sprovesti.

## Zašto Expo

Postepeno usvajanje teže je nego što zvuči. Trebalo je mnogo alata da nativni i React Native kod žive jedan pored drugog, da se zajedno isporučuju i zajedno testiraju. Usvajanje Expoa dalo nam je veliki deo tih alata i iskustvo razvoja zbog kog je rad kroz ceo stek bio zadovoljstvo, a ne muka: veliki skup dobro održavanih nativnih modula i jasan način da pišemo sopstvene u Swiftu i Kotlinu. Takođe je otvorio put napred, jer isti alati prirodno vode ka jednoj Expo aplikaciji.

## Od tri silosa do jednog tima

Počeli smo sa tri grupe: veb, Android i iOS. Svaka funkcionalnost pravljena je tri puta, u tri tima, po tri rasporeda.

Usput su ti silosi postali jedna grupa za inženjering korisničkog iskustva. Inženjeri su brzo savladavali nove jezike. U jednoj nedelji pisali smo Swift, Kotlin, TypeScript i React Native, a granica između „mobilnog” i „veb” programera je nestala.

AI alati su tu napravili pravu razliku. Ubrzali su učenje nepoznatog jezika i baze koda i dali inženjerima samopouzdanje da isporučuju izmene izvan svoje zone komfora.

Ovo putovanje nas je zbližilo.

## Brža isporuka

Nova platforma se isplatila tamo gde je najvažnije: kod naših klijenata.

- **Ažuriranja preko mreže (OTA).** Mnoge ispravke i poboljšanja sada stižu do klijenata bez čekanja na izdanje u prodavnici aplikacija.
- **Brži ciklusi izdanja.** Jedna baza koda znači jedan plan, a promene stižu ranije.
- **Bolja strategija testiranja.** Uložili smo u end-to-end testove, pa smo mogli da se krećemo brže i sigurnije.

Platforma je postala pokretač. Omogućava nam da na potrebe klijenata odgovorimo brže nego ikad.

## Alati, veštine i učenje

Veliki deo moje uloge bio je da pomognem inženjerima da prate tempo promena. Pravio sam interne alate, pisao veštine (skills) za naše AI agente za programiranje i držao radionice i obuke, kako bi se nove prakse proširile na ceo tim, a ne ostale kod nekolicine ljudi.

## O onim memima

Društvene mreže pune su mimova da će programeri uskoro ostati bez posla. Ne verujem u to. AI modeli čine pojedince i organizacije mnogo efikasnijim, ali prelazak iz tradicionalne „fabrike softvera” u agentsku zahteva mnogo rada: nove alate, nove navike, nove bezbednosne prakse i mnogo strpljenja. Taj posao rade inženjeri.

## Hvala

Svima u Neu koji su bili deo ovog putovanja, od rukovodstva do naših mlađih inženjera: hvala vam. Bilo je izuzetno vreme da zajedno gradimo softver na početku nove ere inženjerstva.

## Nova era

Nedostaju mi stari dani i drago mi je što sam bio deo ere kada smo svaku liniju koda pisali sami. Ali ova nova era vraća uzbuđenje koje sam osećao kada sam započinjao karijeru, kada je pravljenje stvari delovalo potpuno novo.

Misija ostvarena. Idemo dalje.
