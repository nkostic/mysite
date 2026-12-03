---
title: SSAI u živom video strimingu
date: 2025-09-20
---

<script>
  import SsaiCover from "$lib/covers/SsaiCover.svelte";
</script>

<SsaiCover lead="Svaka pauza," accent="svoja" rest="publika." live="Uživo" adLabel="Reklamna pauza" />

Sutra počinjem novo poglavlje. Pre toga želim da se osvrnem na vreme provedeno u [Lumenalti](https://lumenalta.com/) i na projekat iz kog sam najviše naučio: izradu serverskog umetanja reklama za sportske prenose uživo.

## Rad na daljinu, mnogo pre nego što je postao normalan

Lumenalta, do 2024. poznata kao Clevertech, radi potpuno na daljinu od osnivanja 2000. godine, dve decenije pre nego što je pandemija rad na daljinu učinila uobičajenim. To iskustvo se vidi u svemu: u načinu na koji timovi komuniciraju, kako se gradi poverenje i kako ljudi napreduju.

Nijednog kolegu nisam upoznao uživo, a ipak su veze koje smo stvorili bile jake. Ljudi su zaista izuzetni, od direktora preko kouča do inženjera i menadžera. Posebno sam voleo obuke. Ideja da je svako lider provlači se kroz sve njih, a igranje Factorija zajedno na obuci za liderstvo je uspomena koju ću čuvati.

Tokom godina radio sam na mnogim projektima i pomagao različitim kompanijama da ostvare svoje ciljeve. Onaj na kom sam proveo najviše vremena, i iz kog sam najviše naučio, bio je ad server.

## Ad server od nule

Naš klijent bio je veliki američki servis za sportski striming, u to vreme drugi po gledanosti na Rokuu. Napravili smo im ad server od nule, kako bi svaka reklamna pauza u utakmici uživo bila prilagođena svakom gledaocu.

AWS je bio naš radni konj, sa [AWS Elemental MediaTailorom](https://aws.amazon.com/mediatailor/) u središtu, a servis za odlučivanje o reklamama napisali smo u Gou.

## Šta je SSAI

Kod tradicionalnog umetanja reklama na strani klijenta, posao radi video plejer. Kada dođe pauza, plejer zaustavlja strim, traži reklamu od ad servera i pušta je iz drugog izvora. To često znači baferovanje, reklame koje blokiraju ad blokeri i drugačije iskustvo na svakom uređaju.

Serversko umetanje reklama (SSAI), poznato i kao „ad stitching”, prebacuje taj posao na server. Reklame se ušivaju u sam video strim, pa gledalac dobija jedan neprekidan strim. Reklame teku glatko kao i utakmica, izgledaju isto na Rokuu, pametnom televizoru ili telefonu i mnogo ih je teže blokirati.

Sa MediaTailorom, pauza uživo izgleda ovako:

1. **Pauza se označi.** Enkoder uživo označava svaku reklamnu pauzu u strimu, obično SCTE-35 markerom.
2. **Svaki gledalac dobija sesiju.** Plejer traži strim preko MediaTailora, koji za svakog gledaoca pravi ličnu sesiju i lični manifest, listu video segmenata.
3. **Ad server odlučuje.** Kada dođe pauza, MediaTailor poziva ad server sa podacima o sesiji. Naš je bio servis u Gou koji smo napravili.
4. **Odgovor stiže kao VAST.** Ad server odgovara VAST dokumentom, standardnim XML formatom sa listom reklama za pauzu.
5. **Reklame se ušivaju.** MediaTailor priprema reklame za striming i prepravlja manifest tog gledaoca tako da reklamni segmenti stoje između segmenata utakmice. Takođe javlja koje su reklame viđene.

Ako je ad server prespor ili ne vrati ništa, MediaTailor pušta zamenski kadar, pa strim nikad ne puca. Zato je brzina obavezan zahtev.

## Licitacija u realnom vremenu, za tren oka

Mnoge reklame u pauzi nisu unapred zakupljene. Prodaju se na aukciji koja traje dok gledalac gleda. To je licitacija u realnom vremenu (RTB):

1. **Izdavač nudi termin.** Platforma na strani ponude (SSP) predstavlja izdavača, u našem slučaju striming servis. Ona šalje zahtev za ponudu, obično u OpenRTB formatu, sa opisom prilike: dužinom pauze, sadržajem, uređajem i regionom.
2. **Oglašivači licitiraju.** Platforme na strani potražnje (DSP) predstavljaju oglašivače. Svaka za delić sekunde odlučuje da li prilika odgovara nekoj njenoj kampanji i koliko da ponudi.
3. **Najbolja ponuda pobeđuje.** Pobeđuje najviša ponuda, a pobednička reklama vraća se kao VAST kreativa, spremna da se ušije u strim.

Cela aukcija mora da se završi za mnogo manje od sekunde, pre početka pauze. Sport uživo to otežava: hiljade gledalaca stižu do iste pauze u istom trenutku, i svaki od njih je posebna aukcija. Uz to, pauza se obično popunjava sa više reklama, takozvanim ad podom, i svaki pod mora da poštuje pravila, poput toga da se dva konkurentska brenda ne prikažu jedan za drugim.

## Rad sa gigantima

Da bismo izgradili sopstvenu mrežu DSP i SSP platformi, povezali smo se sa mnogim platformama ponude i potražnje. To mi je dalo priliku da radim sa inženjerima iz Googlea, Amazona i mnogih drugih kompanija koje su giganti u ovoj oblasti. Mnogo sam naučio od njih, ali i od samog problema.

## Hvala

Mnogo sjajnih inženjera iz celog sveta radilo je na projektima koje sam vodio, i uvek ću se rado sećati vremena koje smo proveli zajedno.

Veliko hvala rukovodstvu Lumenalte, inženjerima i klijentima koji su nam verovali da ih približimo njihovim ciljevima.

Sutra počinje novo poglavlje u [Neo Financialu](/sr/journal/neo/).
