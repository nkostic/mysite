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

Nismo zaustavili svet da bismo prepisali aplikacije. Klijenti su ih koristili svakog dana, a nove funkcionalnosti su stalno stizale. Zato smo izabrali „brownfield” pristup: uvesti React Native u postojeće iOS i Android aplikacije, dokazati ga u produkciji i rasti iznutra. Za manje od četiri meseca polystack platforma je bila postavljena, a nativne aplikacije nijednom nisu prestale da se isporučuju.

<MigrationPath label="Od nativnih aplikacija do Expoa, u pet koraka" native="Nativno (Swift, Kotlin)" rn="React Native" stages={[
  { title: "Dve nativne aplikacije", text: "iOS aplikacija u Swiftu i Android aplikacija u Kotlinu, koje grade odvojeni timovi." },
  { title: "Prvo React Native", text: "Nove funkcionalnosti nastaju kao React Native paketi, a postojeći ekrani se prepisuju jedan po jedan." },
  { title: "Isporuka kao zavisnosti", text: "React Native se pakuje kao AAR za Gradle i XCFramework za Swift Package Manager. Nativne aplikacije nastavljaju da se isporučuju." },
  { title: "Sve iznova", text: "Izdanje za izdanjem, sve veći deo aplikacije prelazi, dok nativne aplikacije ne postanu tanke ljuske." },
  { title: "Jedna Expo aplikacija, uz EAS", text: "Ljuske prelaze u Expo aplikaciju kao nativni moduli. EAS je gradi, ažurira i šalje u prodavnice." },
]} />

### 1. Prvo React Native

Počeli smo sa React Native radnim prostorom pored nativnih aplikacija. Nove funkcionalnosti pravili smo tamo kao pakete, a postojeće ekrane iz nativnih aplikacija prepisivali smo u React Native, jedan po jedan. Svaki paket napisan je jednom i radio je na obe platforme.

### 2. Isporuka kao nativne zavisnosti

Nativnim aplikacijama nije trebao Node niti JavaScript alati da bi sve to koristile. React Native smo pakovali kao obične nativne biblioteke: AAR objavljen za Gradle na Androidu i XCFramework distribuiran preko Swift Package Managera na iOS-u. Za nativnog inženjera, React Native je bio samo još jedna zavisnost sa brojem verzije. Nativni ciklusi izdanja tekli su dalje, a svako izdanje nosilo je malo više React Nativea.

To je isti model koji [Expo vodič za brownfield](https://docs.expo.dev/brownfield/overview/) naziva izolovanim pristupom. Nativna aplikacija koristi React Native kao bilo koju drugu biblioteku, pa se dva sveta mogu kretati svojim tempom.

### 3. Sve iznova

Izdanje za izdanjem, sve veći deo aplikacije je prelazio. Nativni je ostao okvir: pokretanje aplikacije, navigacija između nativnog i React Native sveta i integracije sa platformom do kojih mogu da dođu samo Swift i Kotlin. Nativne aplikacije polako su postale tanke ljuske oko React Nativea.

### 4. Prelazak u Expo

Kada su ljuske postale dovoljno tanke, okrenuli smo model naopačke. Umesto da nativne aplikacije hostuju React Native, [Expo](https://expo.dev/) aplikacija je postala domaćin, a preostali Swift i Kotlin kod prešao je u nju kao nativni moduli. Swift i Kotlin nisu nestali. Postali su fokusirani moduli sa jasnim interfejsom, a sve oko njih postalo je jedna aplikacija.

### 5. EAS u igri

Sa jednom Expo aplikacijom, [EAS](https://expo.dev/eas) (Expo Application Services) je mogao da vodi ceo proces isporuke:

- **EAS Build** gradi iOS i Android binarne fajlove u oblaku.
- **EAS Update** isporučuje izmene JavaScripta i resursa preko mreže. Build prihvata samo ažuriranja napravljena za njegovu verziju okruženja (runtime version), pa ažuriranje nikad ne stiže do binarnog fajla kom ne odgovara.
- **EAS Submit** šalje buildove u App Store i Google Play.
- **EAS Workflows** sve to povezuje u procese. Otisak (fingerprint) nativnog sloja odlučuje da li izmena zahteva novi build za prodavnicu ili može da se isporuči kao ažuriranje preko mreže.

## Zašto Expo

Postepeno usvajanje teže je nego što zvuči. Trebalo je mnogo alata da nativni i React Native kod žive jedan pored drugog, da se zajedno isporučuju i zajedno testiraju. Expo nam je dao veliki deo tih alata i iskustvo razvoja zbog kog je rad kroz ceo stek bio zadovoljstvo, a ne muka: veliki skup dobro održavanih nativnih modula, jasan način da pišemo sopstvene u Swiftu i Kotlinu, nativnu konfiguraciju čuvanu kao kod i proces isporuke napravljen za React Native.

## Od tri silosa do jednog tima

Počeli smo sa tri grupe: veb, Android i iOS. Svaka funkcionalnost pravljena je tri puta, u tri tima, po tri rasporeda.

Usput su ti silosi postali jedna grupa za inženjering korisničkog iskustva. Inženjeri su brzo savladavali nove jezike. U jednoj nedelji pisali smo Swift, Kotlin, TypeScript i React Native, a granica između „mobilnog” i „veb” programera je nestala.

AI alati su tu napravili pravu razliku. Ubrzali su učenje nepoznatog jezika i baze koda i dali inženjerima samopouzdanje da isporučuju izmene izvan svoje zone komfora.

Ovo putovanje nas je zbližilo.

## Brža isporuka

Nova platforma se isplatila tamo gde je najvažnije: kod naših klijenata.

- **Ažuriranja preko mreže (OTA).** Uz EAS Update, mnoge ispravke i poboljšanja sada stižu do klijenata bez čekanja na izdanje u prodavnici aplikacija.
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
