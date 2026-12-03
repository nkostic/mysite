---
title: SSAI v pretakanju videa v živo
date: 2025-09-20
---

<script>
  import SsaiCover from "$lib/covers/SsaiCover.svelte";
</script>

<SsaiCover lead="Vsak premor," accent="svoje" rest="občinstvo." live="V živo" adLabel="Oglasni premor" />

Jutri začnem novo poglavje. Prej se želim ozreti na čas pri [Lumenalti](https://lumenalta.com/) in na projekt, iz katerega sem se naučil največ: strežniško vstavljanje oglasov v športne prenose v živo.

## Na daljavo, dolgo preden je bilo to običajno

Lumenalta, ki je bila do leta 2024 znana kot Clevertech, od ustanovitve leta 2000 dela povsem na daljavo, dve desetletji preden je pandemija delo na daljavo naredila za nekaj običajnega. Ta izkušnja se pozna pri vsem: pri tem, kako ekipe komunicirajo, kako se gradi zaupanje in kako ljudje rastejo.

Nobenega sodelavca nisem spoznal v živo, pa vendar so bile vezi, ki smo jih stkali, močne. Ljudje so resnično izjemni, od direktorja do coachev, inženirjev in vodij. Posebej so mi bila všeč usposabljanja. Ideja, da je vsak vodja, se vleče skozi vsa, skupno igranje Factoria na usposabljanju za vodenje pa je spomin, ki ga bom ohranil.

V teh letih sem delal na številnih projektih in različnim podjetjem pomagal doseči njihove cilje. Tisti, pri katerem sem preživel največ časa in iz katerega sem se največ naučil, je bil oglasni strežnik.

## Oglasni strežnik od začetka

Naša stranka je bila velika ameriška storitev za pretakanje športa, takrat drugi najbolj gledani kanal na Rokuju. Njen oglasni strežnik smo zgradili od začetka, da bi bil vsak oglasni premor v tekmi v živo prilagojen vsakemu gledalcu.

AWS je bil naš delovni konj, v središču je bil [AWS Elemental MediaTailor](https://aws.amazon.com/mediatailor/), storitev za odločanje o oglasih pa smo napisali v Go.

## Kaj je SSAI

Pri tradicionalnem vstavljanju oglasov na strani odjemalca delo opravi video predvajalnik. Ko pride premor, predvajalnik ustavi pretok, od oglasnega strežnika zahteva oglas in ga predvaja iz drugega vira. To pogosto pomeni nalaganje, oglase, ki jih ustavijo blokatorji oglasov, in drugačno izkušnjo na vsaki napravi.

Strežniško vstavljanje oglasov (SSAI), imenovano tudi »ad stitching«, to delo prenese na strežnik. Oglasi so všiti v sam video pretok, zato gledalec prejme en neprekinjen pretok. Oglasi tečejo enako gladko kot tekma, na Rokuju, pametnem televizorju ali telefonu so videti enako in jih je veliko težje blokirati.

Z MediaTailorjem premor v živo poteka takole:

1. **Premor se označi.** Kodirnik v živo vsak oglasni premor v pretoku označi z oznako, običajno z markerjem SCTE-35.
2. **Vsak gledalec dobi sejo.** Predvajalnik zahteva pretok prek MediaTailorja, ki za vsakega gledalca ustvari lastno sejo in lasten manifest, torej seznam video segmentov.
3. **Oglasni strežnik odloči.** Ko pride premor, MediaTailor pokliče strežnik za odločanje o oglasih s podatki o seji. Naš je bila storitev v Go, ki smo jo zgradili.
4. **Odgovor pride kot VAST.** Oglasni strežnik odgovori z dokumentom VAST, standardnim formatom XML, ki našteje oglase za premor.
5. **Oglasi se všijejo.** MediaTailor pripravi oglase za pretakanje in prepiše manifest tega gledalca, tako da so oglasni segmenti med segmenti tekme. Sporoči tudi, kateri oglasi so bili videni.

Če je oglasni strežnik prepočasen ali ne vrne ničesar, MediaTailor predvaja nadomestni zaslon, zato se pretok nikoli ne prekine. Hitrost je zato nujna zahteva.

## Dražbe v realnem času v hipu

Veliko oglasov v premoru ni zakupljenih vnaprej. Prodajo se na dražbi, ki poteka, medtem ko gledalec gleda. To so dražbe v realnem času (RTB):

1. **Izdajatelj ponudi prostor.** Platforma na strani ponudbe (SSP) zastopa izdajatelja, v našem primeru storitev za pretakanje. Pošlje zahtevo za ponudbo, običajno v formatu OpenRTB, ki opiše priložnost: dolžino premora, vsebino, napravo in regijo.
2. **Oglaševalci dajo ponudbe.** Platforme na strani povpraševanja (DSP) zastopajo oglaševalce. Vsaka v delčku sekunde odloči, ali se priložnost ujema s katero od njenih kampanj, in koliko bo ponudila.
3. **Zmaga najboljša ponudba.** Zmaga najvišja ponudba, zmagovalni oglas pa se vrne kot oglas VAST, pripravljen, da se všije v pretok.

Celotna dražba se mora končati v precej manj kot sekundi, preden se premor začne. Šport v živo to še oteži: tisoče gledalcev pride do istega premora v istem trenutku in vsak od njih je ločena dražba. Poleg tega se premor običajno zapolni z več oglasi, tako imenovanim »ad podom«, in vsak pod mora upoštevati pravila, na primer da se dve konkurenčni blagovni znamki ne prikažeta ena za drugo.

## Delo z velikani

Da bi zgradili lastno omrežje DSP in SSP, smo se povezali s številnimi platformami ponudbe in povpraševanja. Tako sem dobil priložnost delati z inženirji iz Googla, Amazona in mnogih drugih podjetij, ki so na tem področju velikani. Veliko sem se naučil od njih in od samega problema.

## Hvala

Na projektih, ki sem jih vodil, so delali številni odlični inženirji z vsega sveta in na skupni čas se bom vedno rad spominjal.

Velika hvala vodstvu Lumenalte, inženirjem in strankam, ki so nam zaupale, da jih približamo njihovim ciljem.

Jutri se začne novo poglavje pri [Neo Financial](/sl/journal/neo/).
