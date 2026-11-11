# Aufgabenblatt: Sitzplatzbuchung mit Node.js und PostgreSQL

Schritt für Schritt von der Oberfläche bis zur fehlertoleranten Buchung. Geschätzte Dauer: 8 bis 12 Stunden, verteilt auf mehrere Sessions.

## Worum es geht

Du baust ein kleines Buchungssystem für Sitzplätze in einem Flugzeug. Zwei Nutzer sollen gleichzeitig denselben Sitz wählen können, ohne dass er doppelt vergeben wird, und eine wiederholte Anfrage darf nicht zweimal buchen. Am Ende hast du die Kernprobleme verteilter Systeme (Nebenläufigkeit, Konsistenz, Idempotenz, Teilausfälle) an einem Beispiel selbst erlebt und gelöst.

**Lernziele**

- Eine Race Condition selbst auslösen, beobachten und beheben
- Optimistic Locking mit Versionsnummer und Compare-and-Swap in SQL umsetzen
- Idempotency-Keys einsetzen
- Mehrere Schritte als Saga mit Kompensation absichern
- Das Verhalten bei Datenbankausfall bewusst gestalten

**Voraussetzungen**

- Node.js ab Version 20 und npm
- Docker (für PostgreSQL)
- Grundkenntnisse in HTML, CSS, JavaScript und SQL


Arbeite jede Phase vollständig durch, bevor du zur nächsten gehst. Am Ende jeder Phase steht ein **Checkpoint**: Wenn du ihn nicht beantworten kannst, wiederhole die Phase.

## Überblick

| Phase | Thema | Ergebnis | Erledigt
| --- | --- | --- | --- |
| 1 | Frontend-Design | Statischer Sitzplan im Browser | x |
| 2 | Datenbank aufsetzen | Laufendes PostgreSQL mit Tabellen | x |
| 3 | Erste Werte | Flug und Sitze als Testdaten | x |
| 4 | API | Sitzplan als JSON abrufbar | x |
| 5 | Frontend anbinden | Sitzplan zeigt echte Daten | x |
| 6 | Buchen mit Compare-and-Swap | Sicheres Buchen mit Konflikterkennung | x |
| 7 | Race Condition erleben | Naive und sichere Variante im Vergleich |
| 8 | Idempotenz | Wiederholte Anfragen buchen nur einmal |
| 9 | Saga | Buchung mit Zahlung und Kompensation |
| 10 | Ausfälle | Verhalten bei Datenbankausfall |

## Phase 1: Frontend-Design

Ziel: Der Sitzplan steht als statische Seite, noch ohne Backend. Erst das Aussehen und die Zustände, dann die Technik.

**Aufgaben**

1. Skizziere auf Papier einen Sitzplan für 10 Reihen mit je 6 Sitzen (A bis F, mit Gang zwischen C und D). Überlege, welche Informationen der Nutzer braucht: Sitznummer, Status, eine Buchen-Schaltfläche.
2. Lege `frontend/index.html`, `style.css` und `app.js` an.
3. Baue den Sitzplan als CSS-Grid mit fest eingetragenen Sitzen.
4. Definiere **vier Zustände** und gib jedem ein eigenes Aussehen: *frei*, *belegt*, *ausgewählt*, *eben vergeben* (Konflikt). Verlasse dich nicht nur auf Farbe, nutze zusätzlich Beschriftung oder Muster, damit der Plan auch für Farbenblinde lesbar ist.
5. Schreibe in `app.js` die Logik für die Auswahl: Klick auf einen freien Sitz wählt ihn aus, ein zweiter Klick hebt die Auswahl auf, belegte Sitze sind nicht klickbar.
6. Platziere eine Meldungszeile für Rückmeldungen (zum Beispiel „Sitz 12A wurde gerade vergeben“). Sie bleibt zunächst leer.

**Hinweise**

- Ein `<button>` pro Sitz ist besser als ein `<div>`, weil Tastaturbedienung und Screenreader dann funktionieren.
- Speichere den Zustand eines Sitzes in einem Attribut, zum Beispiel `data-status="free"`, und style danach mit `[data-status="free"]`.

**Checkpoint**

- Du kannst alle vier Zustände im Browser sehen, indem du sie testweise von Hand im HTML setzt.
- Warum ist es sinnvoll, den Zustand „eben vergeben“ schon jetzt im Design vorzusehen?

## Phase 2: Datenbank aufsetzen

Ziel: Ein laufendes PostgreSQL mit den Tabellen für Sitze und Idempotency-Keys.

**Aufgaben**

1. Starte PostgreSQL in Docker:

```
docker run --name flights-db -e POSTGRES_PASSWORD=geheim -e POSTGRES_DB=flights -p 5432:5432 -d postgres:16
```

2. Öffne eine SQL-Konsole in der Datenbank:

```
docker exec -it flights-db psql -U postgres -d flights
```

3. Entwirf die Tabelle `seats` selbst. Sie braucht: Flug, Sitznummer, Besitzer (leer = frei) und eine Versionsnummer. Überlege, welche Spalten zusammen den **Primärschlüssel** bilden und welche Startwerte sinnvoll sind.
4. Entwirf die Tabelle `idempotency_keys`. Sie braucht einen eindeutigen Schlüssel, die gespeicherte Antwort (Typ `jsonb`) und einen Zeitstempel.
5. Lege beide Tabellen in `db/schema.sql` ab, damit du die Datenbank jederzeit neu aufbauen kannst. Teste das, indem du die Tabellen löschst und die Datei erneut einspielst.

**Hinweise**

- Besitzer ohne Wert ist in SQL `NULL`. Schau nach, wie man darauf prüft (`IS NULL`).
- Überlege, warum der Primärschlüssel von `idempotency_keys` genau der Schlüssel selbst sein muss.

**Checkpoint**

- `\dt` in psql zeigt beide Tabellen.
- Was passiert, wenn du zwei Zeilen mit demselben Primärschlüssel einfügen willst, und warum ist genau das später nützlich?

## Phase 3: Erste Werte setzen

Ziel: Ein Flug mit allen Sitzen als Testdaten.

**Aufgaben**

1. Füge in `db/seed.sql` alle 60 Sitze (Reihen 1 bis 10, Buchstaben A bis F) für den Flug `LH400` ein.
2. Setze zwei Sitze von Hand auf belegt (zum Beispiel 3A und 3B), damit du später beide Zustände siehst.
3. Schreibe Abfragen für diese Fragen:
   - Wie viele Sitze sind frei?
   - Welche Sitze in Reihe 3 sind belegt, und von wem?
   - Welche Version hat Sitz 12A?
4. Führe von Hand ein Update aus, das Sitz 5C an „Anna“ vergibt, und beobachte, wie sich die Version verändert (oder eben nicht, wenn du sie nicht mit hochzählst).

**Hinweise**

- `generate_series(1, 10)` erzeugt eine Zahlenfolge. Für die Buchstaben kannst du eine feste Liste per `unnest(ARRAY['A','B','C','D','E','F'])` verwenden, zusammen mit einem `CROSS JOIN`.

**Checkpoint**

- `SELECT count(*) FROM seats` liefert 60.
- Warum zählt dein Update aus Aufgabe 4 die Version nicht automatisch hoch, und was müsstest du tun, damit es das tut?

## Phase 4: Backend-API zum Lesen

Ziel: Ein Node-Server, der den Sitzplan als JSON ausliefert.

**Aufgaben**

1. Initialisiere `backend/` mit `npm init` und installiere `pg` sowie ein Web-Framework deiner Wahl (Express oder Fastify).
2. Lege einen **Connection Pool** an. Lies Zugangsdaten aus Umgebungsvariablen, nicht aus dem Code.
3. Baue `GET /flights/:flightId/seats`. Die Antwort enthält pro Sitz Nummer, Besitzer und **Version**.
4. Gib bei einem unbekannten Flug einen sinnvollen Statuscode zurück.
5. Erlaube Anfragen vom Frontend (CORS), oder liefere das Frontend direkt vom Backend aus.

**Checkpoint**

- `curl localhost:3000/flights/LH400/seats` liefert 60 Sitze mit Versionsnummern.
- Warum ist ein Connection Pool besser, als für jede Anfrage eine neue Verbindung zu öffnen?

## Phase 5: Frontend anbinden

Ziel: Der Sitzplan im Browser zeigt die echten Daten aus der Datenbank.

**Aufgaben**

1. Rufe beim Laden der Seite die API auf und erzeuge die Sitze aus der Antwort, statt sie fest ins HTML zu schreiben.
2. Übernimm für jeden Sitz Status und **Version** in die Oberfläche (zum Beispiel als `data-version`).
3. Zeige einen Ladezustand und eine Fehlermeldung, falls das Backend nicht erreichbar ist. Teste beides, indem du das Backend stoppst.
4. Füge eine Schaltfläche „Aktualisieren“ hinzu, die den Plan neu lädt.

**Checkpoint**

- Wenn du in psql einen Sitz belegst und danach auf „Aktualisieren“ klickst, ändert er sich im Browser.
- Woran erkennst du, dass die Anzeige im Browser immer ein Stand **aus der Vergangenheit** ist? Was bedeutet das für das Buchen?

## Phase 6: Buchen mit Compare-and-Swap

Ziel: Eine Buchung, die Konflikte sicher erkennt.

**Aufgaben**

1. Baue `POST /bookings` mit den Feldern Flug, Sitz, Passagiername und **erwartete Version**.
2. Setze die Buchung mit **einem einzigen** `UPDATE` um, das nur dann etwas ändert, wenn die Version noch stimmt. Zähle dabei die Version hoch.
3. Werte aus, **wie viele Zeilen** das `UPDATE` geändert hat. Bei 1 Zeile antwortest du mit Erfolg, bei 0 Zeilen mit dem Statuscode `409 Conflict` und einer verständlichen Meldung.
4. Unterscheide in der Antwort bei Konflikt, ob der Sitz inzwischen vergeben ist oder nur die Version veraltet war (zum Beispiel durch eine zweite Abfrage nach dem Fehlschlag).
5. Binde im Frontend die Buchen-Schaltfläche an und zeige bei `409` den Zustand „eben vergeben“ aus Phase 1.

**Hinweise**

- Prüfe **nicht** erst mit einem `SELECT` und schreibe dann mit einem zweiten Befehl. Genau das wäre wieder die Race Condition. Bedingung und Änderung gehören in dasselbe Statement.
- In `pg` findest du die Zahl geänderter Zeilen in `result.rowCount`.

**Checkpoint**

- Du öffnest die Seite in zwei Browserfenstern, wählst in beiden denselben Sitz und buchst nacheinander. Das zweite Fenster zeigt den Konflikt.
- Warum reicht ein `SELECT` vor dem `UPDATE` nicht aus, auch wenn es nur Millisekunden vorher passiert?

## Phase 7: Die Race Condition erleben

Ziel: Verstehen, was ohne Schutz passiert, und beweisen, dass dein Schutz funktioniert.

**Aufgaben**

1. Baue absichtlich eine **naive** Variante `POST /bookings-naive`: erst den Sitz lesen, prüfen, ob er frei ist, kurz warten (`setTimeout` von 50 ms simuliert Zahlungsprüfung), dann ohne Versionsprüfung schreiben.
2. Schreibe `scripts/race.js`: Es schickt mit `Promise.all` zwei oder mehr Buchungen für denselben Sitz **gleichzeitig** an den Server.
3. Führe das Skript gegen die naive Variante aus und halte fest, was du siehst: Wie viele Anfragen melden Erfolg, wer steht am Ende in der Datenbank?
4. Führe dasselbe Skript gegen `POST /bookings` aus Phase 6 aus.
5. Erhöhe die Zahl paralleler Anfragen auf 20. Zähle Erfolge und Konflikte und prüfe, ob es **genau einen** Erfolg gibt.
6. Schreibe in drei Sätzen auf, warum die naive Variante versagt und die sichere nicht.

**Checkpoint**

- Die sichere Variante liefert bei beliebig vielen gleichzeitigen Anfragen genau einen Erfolg.
- Wie würdest du das Skript erweitern, um **viele verschiedene Sitze** gleichzeitig zu testen und danach automatisch zu prüfen, dass kein Sitz doppelt vergeben wurde?

## Phase 8: Idempotenz

Ziel: Eine wiederholte Anfrage darf nicht zweimal ausgeführt werden.

**Aufgaben**

1. Lass das Frontend bei jedem Klick auf „Buchen“ eine eindeutige ID erzeugen (zum Beispiel mit `crypto.randomUUID()`) und als Header `Idempotency-Key` mitschicken.
2. Baue im Backend die Logik: Zuerst den Schlüssel in `idempotency_keys` eintragen. Gab es ihn schon, liefere die gespeicherte Antwort zurück und führe nichts aus.
3. Lege Schlüssel, Buchung und gespeicherte Antwort in **eine Datenbanktransaktion**. Überlege, welcher Fehler entstünde, wenn sie in getrennten Transaktionen lägen.
4. Teste mit `curl`: Sende dieselbe Buchung mit demselben Schlüssel dreimal hintereinander. Die Version des Sitzes darf nur einmal steigen.
5. Teste mit `Promise.all`: Sende dieselbe Anfrage mit demselben Schlüssel zehnmal **gleichzeitig**. Auch dann darf nur einmal gebucht werden.
6. Entscheide: Wie lange bewahrst du Schlüssel auf, und wie räumst du alte auf?

**Hinweise**

- `INSERT ... ON CONFLICT DO NOTHING` meldet dir über die Zeilenzahl, ob du der Erste warst.
- Was soll passieren, wenn zwei Anfragen mit demselben Schlüssel, aber **verschiedenem Inhalt** eintreffen? Eine saubere Lösung lehnt das ab.

**Checkpoint**

- Zehn parallele Anfragen mit demselben Schlüssel führen zu genau einer Buchung und zehn gleichen Antworten.
- Warum ist eine Buchung idempotent zu machen wichtiger als bei einer reinen Leseabfrage?

## Phase 9: Saga mit Zahlung

Ziel: Eine Buchung mit mehreren Schritten, die bei Fehlern sauber zurückgerollt wird.

**Aufgaben**

1. Erweitere den Ablauf um drei Schritte: **Sitz reservieren** (Status „reserviert“ mit Ablaufzeit), **Zahlung** (ein simulierter Service, der zufällig in 30 Prozent der Fälle fehlschlägt), **Buchung bestätigen**.
2. Ergänze die Tabelle `seats` um eine Spalte für den Status und eine Ablaufzeit. Entwirf selbst die Zustände und ihre erlaubten Übergänge, am besten als kleines Diagramm.
3. Baue die **Kompensation**: Schlägt die Zahlung fehl, wird die Reservierung freigegeben.
4. Baue einen Aufräumjob, der abgelaufene Reservierungen freigibt, falls der Server zwischen den Schritten abstürzt.
5. Teste den Absturz, indem du den Backend-Prozess mitten im Ablauf beendest (zum Beispiel mit einer künstlichen Pause nach der Reservierung). Was bleibt in der Datenbank zurück, und wie räumt dein Job es auf?

**Hinweise**

- Jeder Schritt und jede Kompensation sollte selbst idempotent sein, weil auch sie wiederholt werden können.
- Schreibe die Zustandsübergänge ebenfalls als Compare-and-Swap („von reserviert nach gebucht, nur wenn noch reserviert“).

**Checkpoint**

- Nach 100 Buchungsversuchen mit zufälligen Zahlungsfehlern gilt: Kein Sitz bleibt dauerhaft „reserviert“, und kein Sitz ist ohne erfolgreiche Zahlung „gebucht“.
- Warum lässt sich eine Saga nicht einfach „zurückspulen“ wie eine Datenbanktransaktion?

## Phase 10: Ausfälle bewusst behandeln

Ziel: Das System verhält sich bei Teilausfällen kontrolliert.

**Aufgaben**

1. Stoppe die Datenbank mit `docker stop flights-db`, während das Backend läuft. Was sieht der Nutzer? Verbessere Fehlermeldungen und Statuscodes (`503` statt eines Absturzes).
2. Setze **Timeouts** für Datenbankabfragen und für den simulierten Zahlungsservice. Überlege, was passieren soll, wenn der Timeout eintritt, die Zahlung aber doch durchgegangen ist (das Ergebnis ist **unbekannt**).
3. Baue im Frontend einen **Retry mit Backoff**: Bei `503` wartet die Anfrage 0,5, 1 und 2 Sekunden und wird mit **demselben** Idempotency-Key wiederholt. Beobachte, warum das jetzt sicher ist.
4. Starte die Datenbank während der Wiederholungen neu und prüfe, dass die Buchung am Ende genau einmal gelingt.
5. Setze das Backend hinter zwei Instanzen (zwei Node-Prozesse auf verschiedenen Ports) und stoppe eine davon mitten in einer Buchung. Prüfe, ob das System konsistent bleibt.
6. Schreibe eine halbe Seite: Welche Ausfälle übersteht dein System, welche nicht, und welcher Teil ist weiterhin ein **Single Point of Failure**?

**Checkpoint**

- Du kannst erklären, warum Wiederholungen ohne Idempotency-Key gefährlich gewesen wären.
- Die Datenbank ist noch ein einzelner Server. Wie würde ein Cluster aus mehreren Datenbankservern das Problem lösen, und welches neue Problem (Einigung auf einen Leader) entsteht dadurch?

## Abschluss und Ausblick

Wenn du alle Phasen geschafft hast, hast du Nebenläufigkeit, Optimistic Locking, Idempotenz, Sagas und Fehlerbehandlung selbst umgesetzt. Das ist genau die Grundlage, auf der Buchungs- und Betriebssysteme von Airlines aufbauen.

**Mögliche Erweiterungen**

- Mehrere Flüge und eine Suche (hier passt Eventual Consistency: veraltete Anzeigen sind erlaubt, die Buchung bleibt streng)
- Live-Aktualisierung des Sitzplans per WebSocket oder Server-Sent Events
- Eine Warteliste, die bei Stornierung automatisch nachrückt
- Eine PostgreSQL-Replikation mit Failover und die Frage, wer entscheidet, welcher Server der Primary ist
- Der Umstieg auf einen Raft-basierten Store wie etcd und der Vergleich mit deiner Postgres-Lösung

**Fragen, die du im Vorstellungsgespräch beantworten können solltest**

1. Was ist eine Race Condition, und wie hast du sie in deinem Projekt gelöst?
2. Wann nimmst du Optimistic und wann Pessimistic Locking?
3. Wie stellst du sicher, dass eine wiederholte Zahlung nicht doppelt ausgeführt wird?
4. Was passiert bei einer Saga, wenn der Prozess mitten im Ablauf stirbt?
5. Wo brauchst du Strong Consistency, und wo reicht Eventual Consistency?
