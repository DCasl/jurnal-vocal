# Jurnal personal

Aplicație web personală (PWA, un singur `index.html`) pentru **loguri de text** cu dată și oră, temă/clasificare și copiere ușoară. Textul poate fi **dictat** (română, engleză, germană, franceză, rusă) sau **scris de la tastatură**. Logurile se păstrează în **OneDrive personal** sau într-un **folder local**, ca fișiere Markdown și tabele Excel lunare.

Adresa publică (GitHub Pages): `https://dcasl.github.io/jurnal-personal/`

Prioritatea de utilizare: laptop (Edge/Chrome). Funcționează și pe telefon (Chrome pe Android) și pe un desktop cu drepturi limitate, fără instalare.

---

## 1. Ce face

| Funcție | Descriere |
|---|---|
| Jurnal dictat sau scris | Dictezi cu vocea sau scrii direct în ciornă; textul se poate corecta înainte de salvare. Tema se rostește la început („Temă tarife…”) sau se scrie în câmpul **Temă** |
| Marcă de timp | Fiecare intrare are data și ora începerii și numele dispozitivului |
| Limbi | RO, EN, DE, FR, RU și **AUTO** (limba ghicită la fiecare frază, doar cu Whisper) |
| Două motoare de recunoaștere | **1 · Whisper local** (large-v3-turbo, rulează în browser, gratuit) și **2 · recunoașterea browserului** (Web Speech) |
| Comenzi vocale | Pause / Continue / Stop / New / Set / Change log subject, în engleză și în cele 4 limbi, plus butoane echivalente |
| Trei regimuri | Dictare în jurnal, Copiere în clipboard (fără salvare), Meeting notes (transcriere continuă) |
| Trei surse audio | Microfon, audio din sistem (ecran/filă), ambele |
| Stocare | OneDrive personal (Microsoft Graph, folderul aplicației) sau folder local |
| Excel lunar | `Jurnal_AAAA-LL.xlsx`, actualizat la fiecare salvare |
| Lucru offline | Intrările care nu s-au putut salva rămân pe dispozitiv și se retrimit la următoarea salvare |
| Curățare OneDrive | Șterge fișiere redundante, doar pe cele mai vechi de 60 de zile |

---

## 2. Utilizare rapidă

1. Deschide pagina și extinde panoul **Dictare** (e restrâns implicit; își amintește ultima alegere și se deschide singur când pornești dictarea). Alege limba (RO/EN/DE/FR/RU/AUTO).
2. Apasă butonul **On/Off** (sau **F2**) și vorbește. Poți spune la început: „Temă tarife”, pauză scurtă, apoi textul.
3. Oprește cu **Stop log** (vocal), cu butonul sau cu **F2**.
4. Salvează cu **Salvează** (sau **Ctrl+Enter**). Opțional, din Setări: salvare automată la oprire.

**Scriere fără voce:** nu folosești On/Off; panoul Dictare poate rămâne restrâns. Scrii textul în ciornă, pui tema în câmpul Temă și salvezi cu Ctrl+Enter. Intrarea ajunge în același format ca una dictată.

**Aspect:** pagina este mereu în tema întunecată (Dark), indiferent de tema browserului sau a sistemului. Câmpurile de text (Temă, ciornă, căutare) au fundal gri, mai deschis decât pagina. Secțiunea **Jurnal** (lista intrărilor, căutare, filtre, copiere) este restrânsă la încărcare; se extinde cu un clic pe titlu. Selectoarele Regim, Motor și Sursă audio au aspectul standard; butonul On/Off și limba aleasă au aceeași culoare de accent.

Scurtături: **F2** pornește/oprește · **Alt+1…5** schimbă limba · **Alt+6** = AUTO · **Ctrl+Enter** salvează.

---

## 3. Motoare de recunoaștere

### Motor 1 · Whisper local (recomandat pentru română și engleză)

- Modelul `onnx-community/whisper-large-v3-turbo` rulează **în browser**, în Web Worker, cu **transformers.js 3.8.1**. Detectarea vorbirii folosește **Silero VAD** (`@ricky0123/vad-web`).
- **Nu se instalează nimic manual.** La prima utilizare apeși „Descarcă și pregătește modelul”. Modelul se descarcă de pe `huggingface.co`, bibliotecile de pe `cdn.jsdelivr.net`, apoi rămân în cache-ul browserului (separat pe fiecare dispozitiv și browser). Fă prima descărcare pe Wi-Fi.
- Profiluri de model (Setări → Model Whisper):

| Profil | Dimensiune | Cerințe |
|---|---|---|
| Compact (recomandat) | ≈ 0,56 GB | WebGPU (cu shader-f16, altfel trece automat pe varianta q4) |
| Echilibrat | ≈ 0,76 GB | WebGPU |
| Complet | ≈ 1,6 GB | WebGPU, calitate maximă |
| small, fără WebGPU | ≈ 0,25 GB | merge pe CPU; calitate mai slabă, mai lent |

- Transcrierea **nu e în flux continuu**: textul apare după fiecare pauză de ~1 s, cu o întârziere de 1–5 s.
- **Detector rapid de comenzi** (opțional, ≈ 77 MB, `whisper-base.en`): verifică întâi frazele scurte pentru comenzi în engleză, ca să răspundă mai repede. Comenzile în ro/de/fr/ru trec prin modelul mare și sunt mai lente.
- **Pe telefon folosește profilul Compact.** Profilul Complet are un fișier de ≈1,2 GB care se încarcă integral în memorie; pe un telefon descărcarea poate eșua cu „network error”. Aplicația reia automat descărcarea de până la 3 ori (fișierele terminate rămân în cache), ține ecranul aprins cât timp descarcă și afișează un avertisment dacă pe Android e ales Complet. Ține Chrome deschis în prim-plan, pe Wi-Fi, cu bateria pe „Fără restricții”.
- Setări → **Verifică dispozitivul** arată dacă există WebGPU, shader-f16 și spațiu în browser.
- Pe Android: bateria pe „Fără restricții” și „Pornire automată” activă pentru Chrome. Dictarea cu ecranul blocat nu funcționează.

### Motor 2 · Recunoașterea browserului (Web Speech)

Rămâne disponibilă ca variantă simplă (Chrome/Edge). O singură limbă pe sesiune, calitate mai slabă în română și engleză, nu are AUTO și nu acceptă audio din sistem.

### Cache-ul modelului și curățarea browserului

Modelul (≈0,56 GB la profilul Compact) se descarcă o singură dată pe fiecare dispozitiv și browser și rămâne în **Cache Storage**. După cum se știe (de verificat pe dispozitivele tale), Cache Storage ține de „Cookie-uri și alte date ale site-urilor”, nu de „Imagini și fișiere în cache”.

| Ce cureți în browser | Model Whisper | Alte date ale aplicației |
|---|---|---|
| Doar „Imagini și fișiere în cache” | rămâne, de regulă | rămân |
| „Cookie-uri și alte date ale site-urilor” (sau „Clear site data”) | **se șterge; se descarcă din nou** | se șterg: setări, conectarea la OneDrive, intrările nesalvate din coada offline |
| Mod incognito | nu se păstrează după închidere | nu se păstrează |

Recomandări:
- La curățarea browserului bifează doar „Imagini și fișiere în cache”. Dacă cureți și datele site-urilor, exclude `dcasl.github.io` (Chrome: Setări → Confidențialitate → Cookie-uri și date de site → Comportamente personalizate).
- Browserul poate șterge singur datele când discul e aproape plin. Aplicația cere „stocare persistentă”, dar browserul poate refuza.
- Verificare: Setări → „Verifică dispozitivul”; linia „Spațiu browser: folosit … MB” arată peste 500 MB dacă modelul e în cache.
- Caz rar: dacă ștergi doar Cache Storage (din DevTools) și rămân setările, aplicația crede că modelul e descărcat și îl descarcă din nou, fără confirmare.

### Versiunile modelului Whisper

- Aplicația folosește `onnx-community/whisper-large-v3-turbo` (conversie ONNX a `openai/whisper-large-v3-turbo`, apărut în octombrie 2024), de pe ramura `main` a Hugging Face.
- Versiuni Whisper deschise, în ordine: v2 (decembrie 2022), v3 (noiembrie 2023), large-v3-turbo (octombrie 2024). Ritmul e rar. La ultima verificare (decembrie 2026) nu am găsit un succesor deschis. În martie 2025 OpenAI a lansat gpt-4o-transcribe și gpt-4o-mini-transcribe, disponibile doar prin API, care nu pot rula în browser.
- **Risc de actualizare:** conținutul depozitului ONNX poate fi schimbat pe loc de autor. Cine are modelul în cache rămâne pe versiunea veche; un dispozitiv nou poate primi fișiere diferite de cele testate. Dacă fișierele se redenumesc (de exemplu `q4f16`), descărcarea s-ar putea strica.
- **Opțiune neimplementată (decizie amânată):** fixarea modelului la un commit anume din Hugging Face (opțiunea `revision` din transformers.js), ca toate dispozitivele să primească aceleași fișiere. Trecerea la un model nou ar deveni o schimbare explicită într-un rând de cod.
- Un model nou nu se instalează automat. Modelul activ rămâne cel din `asr-worker.js` (`PROFILES`).

---

## 4. Comenzi vocale

Comanda trebuie rostită **ca frază separată** (pauză înainte și după).

| Comandă | Efect |
|---|---|
| **Pause log** | Nu se mai adaugă text; microfonul rămâne deschis și așteaptă „Continue log” |
| **Continue log** | Reia în aceeași intrare |
| **Stop log** | Salvează intrarea și oprește microfonul |
| **New log** | Intrare nouă; tema = primele cuvinte rostite până la prima pauză |
| **Set log subject** | Închide intrarea curentă și începe una nouă (la fel ca New log, dar în timpul unei intrări) |
| **Change log subject** | Rămâi în aceeași intrare; tema nouă = tot ce spui până la „Continue log” |

Echivalentele în română, germană, franceză și rusă se potrivesc aproximativ (toleranță la mici greșeli de transcriere). Butoanele din blocul **Comenzi vocale / acțiuni rapide** fac același lucru, cu un clic.

---

## 5. Regimuri

- **Dictare în jurnal**: fiecare intrare se salvează cu temă, dată și oră.
- **Copiere**: textul dictat se copiază în clipboard după fiecare frază și la oprire; **nu se salvează nimic automat** (poți salva manual cu „Salvează în jurnal”).
- **Meeting notes**: transcriere continuă, în paragrafe cu oră (`[HH:MM:SS] text`), salvare automată la 1 minut în același fișier (suprascris) și salvare finală la oprire. „New log” închide o ședință și începe alta.

## 6. Sursa audio

- **Microfon** (implicit).
- **Audio din sistem (ecran / filă)**: la pornirea dictării (On) browserul întreabă ce partajezi. Alegi „Tot ecranul” (sau fila întâlnirii) și bifezi „Partajează audio din sistem”. Doar Chrome/Edge pe laptop sau desktop. Nu merge pe Android.
- **Ambele**: microfon și sistem amestecate într-un singur flux. Pe difuzoare, vocea din sistem poate apărea dublată; pe căști nu.
- Sursele din sistem merg **doar cu motorul 1**. Nu există separare pe vorbitori. Cere acordul participanților înainte să transcrii o întâlnire.

## 7. Limba AUTO

Whisper ghicește limba fiecărei fraze. Pentru întâlniri multilingve. Ghicirea poate greși pe fraze foarte scurte sau cu limbi amestecate; la dictare personală e mai sigură limba fixă. Comenzile vocale se caută în toate cele 5 limbi. Intrările se salvează cu limba `auto`.

---

## 8. Stocare și formate

**Fișier per intrare** (Markdown): `AAAA-LL-ZZ_HHMMSS_dispozitiv.md`

```
## 2026-12-27 14:30:00 · ro · Tarife · laptop

Textul intrării…
```

Numele include ora și dispozitivul ca să nu apară conflicte între dispozitive. La nume identic se adaugă un număr.

**Excel lunar**: `Jurnal_AAAA-LL.xlsx` cu coloanele dată, oră, limbă, temă, text, dispozitiv. Se actualizează la salvare dacă e bifată opțiunea din Setări („Actualizează și Excel-ul lunar”) și poate fi citit înapoi de aplicație.

**Unde se salvează**
- **OneDrive personal**: folderul aplicației (`Aplicații\JurnalPersonal`), prin Microsoft Graph, doar cu permisiunea `Files.ReadWrite.AppFolder`. Merge numai cu cont Microsoft personal (autoritate `consumers`).
- **Folder local** (Chrome/Edge pe laptop/desktop): se alege din Setări; poate fi un folder din OneDrive-ul sincronizat. Folderul trebuie reautorizat o dată pe sesiune.

**Butoane utile**: *Deschide ultimul tabel*, *Deschide dosarul OneDrive*, *Clean OneDrive space* (listă cu confirmare; șterge duplicate și `.md`-uri deja acoperite de Excel-ul lunar, doar fișiere mai vechi de 60 de zile; ștergerea merge la coșul OneDrive), *Mergi la setări*.

---

## 9. Instalare și configurare

1. Publică fișierele din repo pe **GitHub Pages** (branch principal, rădăcina). Adresa devine `https://<utilizator>.github.io/<repo>/`.
2. Pentru OneDrive, înregistrează o aplicație în **Microsoft Entra** (cont personal):
   - tip de platformă: **Single-page application (SPA)**;
   - Redirect URI: adresa exactă de Pages, cu `/` la final. Dacă redenumești repozitoriul, adresa se schimbă și trebuie adăugat noul redirect URI (altfel conectarea eșuează);
   - permisiuni delegate Microsoft Graph: `Files.ReadWrite.AppFolder`.
3. În aplicație: Setări → **Client ID Microsoft** → lipești ID-ul aplicației → „OneDrive: neconectat” sus → autentificare.
4. Pe fiecare dispozitiv: în Setări, dă un **nume dispozitivului** (ex. `laptop`, `birou`, `telefon`) și apasă Enter; fără nume, salvarea e refuzată.
5. Pe telefon: deschide adresa în Chrome și „Adaugă pe ecranul principal”.

Pentru Whisper, vezi secțiunea 3 (descărcarea modelului se face din aplicație).

---

## 10. Structura repo-ului

| Fișier | Rol |
|---|---|
| `index.html` | Aplicația livrată (generată din `head.html` + `logic.js` + `app.js`) |
| `head.html` | HTML și CSS |
| `logic.js` | Logică fără interfață: format Markdown/Excel, parser de temă, comenzi vocale, `VoiceLog`, citire Excel, plan de curățare |
| `app.js` | Interfață, motoarele de recunoaștere, stocare (local și Graph), regimuri |
| `asr-worker.js` | Web Worker pentru Whisper (încărcare model, transcriere) |
| `sw.js` | Service worker (rețea mai întâi, cache doar ca rezervă offline; nu ține în cache modelele) |
| `manifest.webmanifest`, `icon-*.png` | PWA |
| `build.sh` | Asamblează `index.html` |

Aplicația nu are server propriu și nu trimite textul nicăieri în afara contului tău OneDrive. Descărcările către `huggingface.co` și `cdn.jsdelivr.net` conțin doar fișiere de model și biblioteci.

---

## 11. Limite cunoscute

- Whisper nu e în flux continuu; întârziere de 1–5 s după fiecare pauză.
- Modelul din Hugging Face nu e fixat la o versiune (vezi „Versiunile modelului Whisper”).
- Pe un desktop de firmă, `huggingface.co` și `cdn.jsdelivr.net` pot fi blocate; fără ele Whisper nu pornește. Test: deschide `https://huggingface.co/onnx-community/whisper-large-v3-turbo/resolve/main/config.json`.
- Dacă dispozitivul nu are WebGPU, folosește profilul „small, fără WebGPU”.
- GitHub Pages nu oferă izolare cross-origin, deci fără WASM multi-thread; profilele fără WebGPU sunt mai lente.
- Audio din sistem: nu există pe Android; nu separă vorbitorii.
- Autentificarea OneDrive cere cont personal Microsoft.

## 12. Stare testare

Verificate automat (browser Chrome fără ecran, voce sintetică, OneDrive simulat): parser de comenzi și de temă, citirea/scrierea Excel, planul de curățare, regimurile Copiere și Meeting notes, comenzile prin butoane și voce, fluxul Whisper cap-coadă cu un model mic de test, audio din sistem (simulat), AUTO.

**Neverificat pe dispozitive reale**: modelul large-v3-turbo cu WebGPU, microfonul real, captarea unui apel real Teams/Meet, calitatea ghicirii limbii cu AUTO, telefonul Xiaomi 15T și desktopul de serviciu. Rezultatele de acolo sunt de confirmat la prima utilizare.

---

*Proiect personal; uz individual.*
