# Servis kol – prototyp (Ú6, KIT/OMO1)

Aplikace na zlepšení procesu servisu kola (servis v Decathlonu, podobný systému iCare).
OMO skupina CECH_20: Jáchym Šípek, Jan Mikolášek.

Prototyp ověřuje TO-BE proces „Oprava jízdního kola v servisu“ podle analytické specifikace z Ú5 (UC01–UC04).
Vzhled je inspirován systémem iCare (boční menu, záložky, dlaždice, katalog s + / −, spodní lišta s cenou); obrázky jsou vlastní.
Aplikace byla vytvořena s pomocí AI (Claude), viz ověřovací protokol `docs/Protokol_U6_CECH_20.pdf`.

## Spuštění
Žádná instalace. Otevřete `index.html` v prohlížeči, nebo použijte GitHub Pages
(Settings → Pages → Deploy from a branch → `main` / `/ (root)`).

Data se ukládají do `localStorage` prohlížeče. Smazání dat: stránka „Sklad & simulace“ → tlačítko pro reset.

## Odchylky od Ú5 (zjištěné při ověřování)
- Cena se potvrzuje při příjmu; po posouzení jde zakázka rovnou do fronty, pokud cena nevzrostla. Telefonát je nutný jen při navýšení ceny.
- Díl lze vybrat už při založení zakázky (okno se souvisejícími úkony).

## Role
Vpravo nahoře lze přepnout roli: **Zaměstnanec**, **Technik 1**, **Technik 2**
(role se drží v rámci karty prohlížeče, takže ve dvou kartách lze simulovat dva techniky).

## Pokrytí
| Případ užití | Obrazovka |
|---|---|
| UC01 Založení zakázky | Domů: hledání zákazníka (telefon / karta / e-mail) nebo kola (sériové číslo) → výběr kola → katalog služeb s ceníkem podle kategorie kola a tlačítky + / − → shrnutí → uložení (A1 bez účtu, A2 kolo mimo účet, validace) |
| UC02 Posouzení a nabídka | Detail zakázky → rezervace skladu, nabídka, telefonát, třídění fronty |
| UC03 Převzetí a oprava | Prioritní fronta, detail zakázky (objednávka dílů, dodatečná závada) |
| UC04 Uzavření, faktura, platba | Detail zakázky, K vyzvednutí, Faktura (čárový kód), Pokladna, Účtenka |

Simulováno: zákaznický účet (IF01), dodavatel (IF02, tlačítko „Simulovat doručení“), pokladna (IF03, načtení faktury podle ID z čárového kódu).
Stránka „Sklad & simulace“ umožňuje vyvolat chyby: selhání vytvoření faktury, nedostupná pokladna, zamítnutá karta, platba bez potvrzení.

## Testy
`python3 tests/e2e_test.py` (Playwright + Chrome) projde happy path a výjimky; výsledek je v `tests/results.json`.

## Omezení prototypu
Bez serveru a přihlášení, skutečná integrace IF01–IF03 není implementována. Čárový kód je Code 39 (SVG); čtečkou nebyl ověřen,
v pokladně se ID zadává ručně.
