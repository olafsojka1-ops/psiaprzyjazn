# Rozpoznanie: generowanie obrazów OpenAI z abonamentu ChatGPT dla Shorts Factory

Data: 2026-09-10. Tor rozpoznawczy, rozdzielny od INTEGRACJI. Bez generowania, bez instalacji,
bez zmiany logowania, bez odczytu sekretów, bez automatyzacji przeglądarki.

## 0. Uwaga o środowisku (ważne dla oceny dowodów)

Ta sesja działa w zdalnym kontenerze Linux, nie na Twoim komputerze. W związku z tym:

- Katalog `C:\Users\cash\shorts-factory-openai-images` jest nieosiągalny. Materiały leżą w
  `shorts-factory-openai-images/` na gałęzi `claude/openai-chatgpt-pro-images-m9vtmi`; przenieś je do
  swojego katalogu roboczego.
- **`developers.openai.com` i `help.openai.com` są zablokowane przez politykę egress tej sesji**
  (CONNECT tunnel failed, 403). Oficjalnych stron dokumentacji nie dało się przeczytać stąd.
- W zamian przeczytałem **kod źródłowy pierwszej strony**: repozytorium `openai/codex`,
  commit `9b033b4` z 2026-09-10 (dzisiejszy HEAD). To jest kod produktu, nie opis osoby trzeciej.
- Na tej maszynie **nie ma zainstalowanego `codex` ani `openai`** (`command -v` puste,
  brak `@openai/codex` w npm global). Inspekcji `codex --help` i `~/.codex/` nie da się wykonać stąd —
  trzeba ją zrobić u Ciebie. Lista poleceń do wykonania jest w sekcji 7.

## 1. Wynik jednym zdaniem

**Droga istnieje i jest pierwszej strony**: Codex ma wbudowane narzędzie `image_gen.imagegen`
(model `gpt-image-2`), które przy logowaniu abonamentowym idzie przez backend Codex, a nie przez
klucz API — ale **nie ma polecenia typu `codex image generate`**; jedyne wejście prowadzi przez
agenta, a strumień `codex exec --json` w ogóle nie emituje zdarzenia obrazu, więc odbiór pliku wymaga
albo warstwy app-server (JSON-RPC, oznaczonej jako eksperymentalna), albo obejścia przez katalog zapisu.

## 2. Rozdzielenie trzech dróg

| | Interfejs ChatGPT (web/app) | Klient Codex (CLI / app-server) | Płatne API |
|---|---|---|---|
| Rozliczanie | abonament | **abonament** (przy loginie ChatGPT) | klucz API, per obraz |
| Programowe wywołanie | brak wspieranego | jest, ale przez agenta | pełne, udokumentowane |
| Wzorzec lokalny (referencja) | ręczny upload | `referenced_image_paths`, do 5 plików | `images/edits` |
| Odbiór pliku | ręczne pobranie | PNG zapisany na dysk | odpowiedź HTTP |
| Kontrola size/quality | UI | **brak** (zaszyte `auto`) | pełna |
| Status na dziś | odpada dla Main | **kandydat** | działa, ale to nie abonament |

Uwaga metodologiczna, o którą prosiłeś: samo zalogowanie do abonamentu faktycznie nie dowodzi, że
obrazy z niego idą. Tutaj dowód jest mocniejszy niż login — patrz sekcja 3, punkt „rozliczanie".

## 3. Co dokładnie potwierdza kod (`openai/codex` @ `9b033b4`)

**Narzędzie istnieje i jest domyślnie włączone.**
`codex-rs/ext/image-generation/` — osobny crate `codex-image-generation-extension`.
Flaga `image_generation` ma `stage: Stable`, `default_enabled: true`
(`codex-rs/features/src/lib.rs:1472`). Narzędzie nazywa się `image_gen.imagegen`.

**Model i parametry.**
`const IMAGE_MODEL: &str = "gpt-image-2"` (`ext/image-generation/src/tool.rs:57`).
Argumenty narzędzia to tylko: `prompt`, `referenced_image_paths` (max 5),
`num_last_images_to_include` (1–5, alternatywa dla ścieżek). Żądanie wysyłane do backendu ma
**na sztywno** `quality: Auto`, `size: "auto"`, `background: Auto`, `n: None`
(`tool.rs:432-439` i `tool.rs:479-487`). To znaczy: **nie ustawisz 9:16 parametrem**, tylko promptem
i/lub kadrowaniem po fakcie, oraz nie wybierzesz jakości ani liczby wariantów.

**Rozliczanie idzie przez abonament, nie przez klucz.**
Backend obrazów używa tego samego providera i tej samej autoryzacji co model rozmowy
(`ext/image-generation/src/backend.rs` — `provider.api_provider()` + `provider.api_auth()`), a klient
POST-uje na ścieżkę `images/generations` / `images/edits` doklejaną do base URL providera
(`codex-api/src/endpoint/images.rs:37,52`). Przy loginie ChatGPT base URL to
`https://chatgpt.com/backend-api/codex`. Test integracyjny pierwszej strony jawnie ustawia
`OPENAI_API_KEY: None`, zapisuje poświadczenia ChatGPT i mimo to oczekuje udanej generacji
(`app-server/tests/suite/v2/imagegen_extension.rs:110-114, 527-535`). To jest twardszy dowód niż sam login.

Odwrotna strona tej samej monety: gate dostępności patrzy na **providera**, nie na tryb logowania
(`extension.rs:44-46`). Jeśli Codex jest zalogowany kluczem API, to samo narzędzie pojedzie na
platformę i **będzie rozliczone per obraz**. Czyli o rozliczaniu decyduje wyłącznie to, jakim
poświadczeniem jest zalogowany Codex — to trzeba w Mainie kontrolować i weryfikować.

**Plik wynikowy trafia na dysk.**
`{CODEX_HOME}/generated_images/{thread_id}/{call_id}.png`
(`artifact.rs:11-34`, save root = `config.codex_home` ustawiane w `app-server/src/extensions.rs:114`).
Domyślnie `~/.codex/generated_images/...`. Ścieżka wraca też w polu `saved_path` itemu.

**Błąd, limit i zakończenie są rozróżnialne — ale nie na każdej warstwie.**
Item `ImageGeneration` ma `status` (`in_progress` / `completed` / `failed`), `saved_path` oraz
`failure` (`ext/items/.../image_generation.rs:28-53`). Przy wyczerpaniu limitu `failure` to
`UsageLimitExceeded { limit_id: "image_gen", resets_at }` (`tool.rs:253-278`), a backend zwraca 429 z
nagłówkami `x-codex-active-limit: image_gen`, `x-image-gen-primary-used-percent`,
`x-image-gen-primary-window-minutes`, `x-image-gen-primary-reset-at`
(`imagegen_extension.rs:483-497`). Zwykły błąd HTTP daje `status: failed` bez `failure`.

**Osobny licznik limitu.** `limit_id == "image_gen"` jest odrębnym kubełkiem od kubełka kodowania
(`"codex"`). Generowanie obrazów ma własne okno i własny reset.

## 4. Czego kod NIE potwierdza (konkretne braki)

1. **Brak podkomendy CLI.** Lista podkomend `codex` (`cli/src/main.rs:147-207`) to m.in. `exec`,
   `review`, `login`, `mcp`, `plugin`, `app-server`, `doctor`, `resume`, `queue` — **nie ma `image`**.
   Nie ma `--size`, `--quality`, `--out`. Wejściem jest agent, nie polecenie.
2. **`codex exec --json` nie zna obrazów.** Wyliczenie `ThreadItemDetails`
   (`exec/src/exec_events.rs:107-133`) obejmuje `AgentMessage`, `Reasoning`, `CommandExecution`,
   `FileChange`, `McpToolCall`, `CollabToolCall`, `WebSearch`, `TodoList`, `Error` — **brak
   `ImageGeneration`**. W `exec/src/` nie ma ani jednego wystąpienia `ImageGeneration`. Czyli
   headless JSONL **nie poda Ci ścieżki pliku ani przyczyny limitu jako danych**; zobaczysz tylko
   tekst agenta i ewentualny `turn.failed` z gołym `message: String` (`exec_events.rs:92-94`).
3. **`codex exec --json` nie podaje zużycia limitu.** `Usage` w strumieniu to wyłącznie tokeny
   (`exec_events.rs:61-73`); w całym `exec/src/` zero wystąpień `rate_limit`.
4. **Warstwa, która to wszystko ma, jest oznaczona jako eksperymentalna.** Podkomenda `app-server`
   ma w opisie `[experimental]` (`cli/src/main.rs:170`). Kontrakt może się zmienić bez ostrzeżenia.
5. **Niedeterminizm agenta.** To model decyduje, czy i jak wywołać `imagegen`. Nie ma gwarancji
   „jedno wywołanie = jeden obraz"; opis narzędzia wręcz instruuje model, żeby generował bez pytania
   (`imagegen_description.md`), ale to instrukcja dla modelu, nie kontrakt.
6. **Uprawnienia planów niepotwierdzone oficjalnie.** Które plany (Plus / Pro / Business) mają
   `imagegen` i jak duże są okna — tego nie ma w kodzie i nie dało się przeczytać z zablokowanej
   dokumentacji. Wymaga sprawdzenia u Ciebie.
7. **Brak lokalnej inspekcji.** `codex --help`, `codex doctor`, `codex login status`, zawartość
   `~/.codex/` — do zrobienia na Twojej maszynie.

## 5. Odpowiedzi na cztery pytania

**1. Czy jest obsługiwana droga programowa bez klucza API?**
Tak co do mechanizmu: pierwszorzędne narzędzie w kliencie Codex, jadące na poświadczeniu
abonamentowym. Nie co do formy: **nie istnieje wspierany interfejs skryptowy do samego generowania
obrazów** — nie ma podkomendy, nie ma udokumentowanego API obrazów na abonamencie. To, co jest, to
funkcja agenta, do której da się dojść skryptem. Traktuj jako „działa, ale bez obietnicy stabilności".

**2. Wzorzec lokalny + prompt + odbiór pliku + rozpoznanie błędu/limitu/zakończenia?**
- Wzorzec lokalny: **tak**, `referenced_image_paths`, do 5 plików, ścieżki absolutne.
- Prompt: **tak**.
- Plik wynikowy: **tak**, PNG w `~/.codex/generated_images/<thread_id>/<call_id>.png`.
- Rozróżnienie stanów: **tak, ale tylko przez app-server** (`item/completed` z `status` i `failure`).
  Przez `codex exec` — **nie**, trzeba by parsować tekst albo skanować katalog, co jest kruche.
- Nie da się: ustawić rozmiaru, proporcji, jakości, liczby wariantów.

**3. Czy Main uruchomi to bez klikania i pobierania ręcznego?**
Tak, bez przeglądarki i bez klikania: `codex exec` jest w pełni nieinteraktywne, plik ląduje na dysku.
Warunek: jednorazowy `codex login` (interaktywny, robisz Ty; na serwerze bez przeglądarki jest
`--device-auth`). Zastrzeżenie: **wiarygodny odbiór wyniku wymaga app-server**, bo `exec --json`
nie wystawia itemu obrazu.

**4. Jak mierzyć zużycie abonamentu?**
Jest do tego prawdziwe wejście, nie zgadywanie. Metoda app-server `account/rateLimits/read`
(`app-server-protocol/src/protocol/common.rs:1300`) zwraca `GetAccountRateLimitsResponse` z polem
**`rate_limits_by_limit_id`** — mapą kubełków po `limit_id`, czyli osobno `image_gen`
(`v2/account.rs:327-344`). Każdy kubełek ma `primary`/`secondary` z `used_percent`,
`window_duration_mins`, `resets_at` (`v2/account.rs:673-680`), plus `plan_type` i
`rate_limit_reached_type`. Jest też notyfikacja push `account/rateLimits/updated`.

Sposób pomiaru: odczyt `used_percent` dla `image_gen` **przed** i **po** generacji → empiryczny koszt
jednego obrazu w procentach okna. To jedyna uczciwa jednostka.
**Nie przeliczam oznaczenia 20× na liczbę obrazów** — ten mnożnik dotyczy kubełka kodowania, a obrazy
mają własny `limit_id`; te dwie rzeczy nie są wymienne. Liczby krążące w sieci (np. „~50 promptów na
3 h", „~200 obrazów dziennie") pochodzą ze źródeł nieoficjalnych i traktuję je wyłącznie jako sygnał,
że warto zmierzyć samemu.

## 6. Ryzyka dla skali 81 obrazów dziennie

- **Czas.** Opis narzędzia pierwszej strony mówi wprost, że imagegen „potrzebuje kilku minut"
  i każe rezerwować 120 s na pierwsze wywołanie. Przy ~2 min na obraz 81 sztuk sekwencyjnie to
  ~2,7 h dziennie. Równoległość między wątkami — niezmierzona, prawdopodobnie ograniczona.
- **Limit `image_gen`.** Nieznana pojemność. Do zmierzenia, zanim cokolwiek budujemy.
- **Brak kontroli proporcji.** Shorts to 9:16. `size: "auto"` = ryzyko, że dostaniesz kwadrat lub
  poziom; potrzebny prompt wymuszający kadr i/lub przycięcie po fakcie.
- **Stabilność.** Powierzchnia eksperymentalna + agent w środku = pipeline, który może paść po
  aktualizacji Codeksa. Potrzebny wariant zapasowy (fal / API) i przełącznik.
- **Jedno konto, jeden `~/.codex/auth.json`.** Równoległe procesy Maina dzielą jedną sesję i jeden
  limit; kolizje i wyścigi o odświeżenie tokenu są realne.
- **Zgodność.** To funkcja pierwszej strony używana zgodnie z przeznaczeniem, nie obejście —
  ale automatyczne pompowanie 81 generacji dziennie warto wcześniej skonfrontować z warunkami
  Twojego planu (sekcja 7, punkt 1).

## 7. Co sprawdzić u siebie, zanim cokolwiek uruchomimy (nadal tylko odczyt)

1. Przeczytaj **na swojej maszynie** dwie strony, których ta sesja nie mogła otworzyć:
   `https://developers.openai.com/codex/cli` oraz
   `https://help.openai.com/en/articles/11369540` (Codex w planie ChatGPT) — pod kątem zapisów o
   obrazach, limitach i o automatyzacji.
2. `codex --version` i `codex --help` — czy podkomenda `image` faktycznie nie istnieje w Twojej wersji.
3. `codex exec --help` — potwierdź `--json`, `--output-schema`, `--output-last-message`.
4. `codex login status` — jakim poświadczeniem jest zalogowany (ma pokazać ChatGPT, nie API key).
   Nie odczytuj wartości tokenu.
5. `codex doctor` — stan instalacji, konfiguracji i auth.
6. `dir %USERPROFILE%\.codex` — czy istnieje `generated_images` (ślad po wcześniejszych generacjach).
7. Odczytaj limity **bez generowania**: uruchom `codex app-server`, wyślij `initialize`, potem
   `account/rateLimits/read`, i zobacz, czy w `rateLimitsByLimitId` w ogóle pojawia się klucz
   `image_gen`. Jeśli się nie pojawia przed pierwszą generacją — zapamiętaj to, bo wtedy pomiar
   „przed" będzie miał wartość pustą i baseline trzeba wziąć inaczej.

## 8. Plan jednej próby na istniejącym wzorcu psa

Cel: jedna generacja, jeden obraz, pełny pomiar. Nie adapter, nie pętla, nie integracja.

**Warunki wstępne:** punkty 2–7 z sekcji 7 wykonane; Codex zalogowany kontem ChatGPT;
`OPENAI_API_KEY` **nieustawiony w środowisku tej próby** (żeby wykluczyć rozliczenie kluczem);
katalog roboczy poza worktree INTEGRACJI.

**Krok 0 — baseline.** `account/rateLimits/read` → zapisz cały JSON do `01-baseline.json`.
Interesuje nas `rateLimitsByLimitId.image_gen.primary.usedPercent` i `resetsAt`.

**Krok 1 — jedna generacja.** Jedno wywołanie `codex exec` z promptem, który: wskazuje **absolutną
ścieżkę do istniejącego wzorca psa**, opisuje scenę, wymusza kadr pionowy 9:16, i każe zwrócić
w ostatniej wiadomości wyłącznie ścieżkę zapisanego pliku. Warte użycia `--output-schema` z prostym
schematem `{ saved_path: string }`, żeby odpowiedź dała się sparsować. Równolegle zapisz cały
strumień `--json` do pliku — to jest materiał dowodowy, na ile ta warstwa w ogóle nadaje się do Maina.

**Krok 2 — odbiór.** Sprawdź `~/.codex/generated_images/<thread_id>/`: czy powstał PNG, jakie ma
wymiary (czy `auto` dało 9:16), jaki rozmiar pliku, czy postać psa zgadza się ze wzorcem.

**Krok 3 — pomiar.** Ponowny `account/rateLimits/read` → `02-po-generacji.json`.
Delta `usedPercent` na kubełku `image_gen` = koszt jednego obrazu. Dopiero z tego liczymy, czy
81 dziennie się mieści — nigdy z mnożnika planu.

**Krok 4 — czas.** Zmierz wall-clock całego `codex exec`. To wejście do rachunku przepustowości.

**Kryteria zaliczenia próby** (wszystkie muszą być spełnione, żeby w ogóle rozmawiać o adapterze):
- powstał plik PNG na dysku, bez żadnego kliknięcia,
- w ruchu nie było klucza API (potwierdzone przez brak zmiennej i przez `login status`),
- `image_gen.usedPercent` drgnął — czyli mamy licznik, którym da się sterować,
- wynikowy kadr jest 9:16 albo wiemy, jak go deterministycznie wymusić,
- podobieństwo do wzorca psa jest na poziomie użytecznym dla marki.

**Kryteria odrzucenia:** brak kubełka `image_gen` w odczycie limitów (nie zmierzymy zużycia),
albo `saved_path` nieosiągalne bez parsowania tekstu i bez app-server, albo czas jednej generacji
powyżej ~4 min (81 sztuk przestaje się mieścić w dobie przy sekwencji).

**Czego próba świadomie nie sprawdza:** równoległości, stabilności w czasie, zachowania przy
wyczerpaniu limitu (to zobaczymy dopiero na skali), oraz jakości edycji wielu referencji naraz.

## 9. Źródła

Kod pierwszej strony, `github.com/openai/codex` @ `9b033b4` (2026-09-10):
`codex-rs/ext/image-generation/{tool.rs,backend.rs,extension.rs,artifact.rs,imagegen_description.md}`,
`codex-rs/codex-api/src/endpoint/images.rs`, `codex-rs/features/src/lib.rs`,
`codex-rs/exec/src/{cli.rs,exec_events.rs}`, `codex-rs/cli/src/main.rs`,
`codex-rs/app-server/src/extensions.rs`, `codex-rs/app-server-protocol/src/protocol/v2/account.rs`,
`codex-rs/app-server/tests/suite/v2/imagegen_extension.rs`, `codex-rs/protocol/src/{protocol.rs,error.rs}`.

Niedostępne z tej sesji (blokada egress, do przeczytania u Ciebie):
`developers.openai.com/codex/cli`, `developers.openai.com/codex/auth`,
`help.openai.com/en/articles/11369540`, `developers.openai.com/api/docs/guides/image-generation`.

Nieoficjalne, tylko jako sygnał — **nie jako podstawa liczb**: repozytoria osób trzecich
`jdmnk/codex-imagegen-cli` i `qwwiwi/codex-gpt-image-2-subscription` (potwierdzają niezależnie brak
podkomendy CLI i drogę przez backend Codeksa), oraz publicystyka o limitach obrazów w planach ChatGPT.

## 10. Stan

Zatrzymane przed pierwszym generowaniem, zgodnie z poleceniem. Adapter niebudowany.
Czekam na decyzję co do próby z sekcji 8.
