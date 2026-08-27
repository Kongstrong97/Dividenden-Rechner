# 🏝️ Mallorca Lieblingsorte

Eine kleine **Handy-App** (Progressive Web App), in der ihr eure besten Orte auf
Mallorca sammelt – Restaurants, Strände, Ausflüge, Shopping, Bars und Tipps.
Fotos lassen sich optional hinzufügen, und alles wird **automatisch gespeichert**.

Die App ist bewusst so gebaut, dass sie **sofort funktioniert** (lokal auf dem
Gerät) und sich mit einem kostenlosen Cloud-Konto zusätzlich **geräteübergreifend
synchronisiert**.

---

## 1. App öffnen & aufs Handy legen

Die App ist eine ganz normale Website (die Dateien in diesem Ordner).
Wenn der Ordner z. B. über GitHub Pages veröffentlicht ist, erreicht ihr sie unter
`…/mallorca/`.

**Auf dem iPhone (Safari):** Seite öffnen → Teilen-Symbol → *„Zum Home-Bildschirm“*.
**Auf Android (Chrome):** Seite öffnen → Menü ⋮ → *„App installieren“* / *„Zum Startbildschirm“*.

Danach liegt sie wie eine echte App als Icon (Kathedrale 🏰) auf dem Handy und
startet im Vollbild – auch offline.

---

## 2. Sofort loslegen (lokal)

- Unten rechts auf **+** tippen → Name, Kategorie, Ort, Notiz und optional ein Foto.
- Es wird **automatisch gespeichert**.
- Suchen über die Suchleiste, filtern über die farbigen Kategorie-Chips.

> In diesem Modus liegen die Daten nur auf **diesem einen Gerät**.
> Für „von jedem Gerät aus“ kommt Schritt 3.

---

## 3. Geräteübergreifend synchronisieren (einmalig einrichten, ~5 Min.)

Damit Änderungen automatisch auf **allen** Geräten landen, nutzt die App einen
kostenlosen **Supabase**-Account (kleine Cloud-Datenbank).

### a) Supabase-Projekt anlegen
1. Auf <https://supabase.com> kostenlos registrieren.
2. **New project** anlegen (Name/Passwort frei wählbar, Region z. B. Frankfurt).

### b) Datenbank-Tabelle erstellen
Im Supabase-Projekt links auf **SQL Editor** → **New query** → folgendes einfügen
und **Run** drücken:

```sql
create table if not exists public.mallorca_places (
  id text primary key,
  name text not null,
  category text,
  area text,
  notes text,
  favorite boolean default false,
  photo text,
  created_at timestamptz,
  updated_at timestamptz,
  deleted boolean default false
);

-- Zugriff über den öffentlichen anon-Key erlauben
alter table public.mallorca_places enable row level security;

create policy "mallorca read"   on public.mallorca_places for select using (true);
create policy "mallorca insert" on public.mallorca_places for insert with check (true);
create policy "mallorca update" on public.mallorca_places for update using (true) with check (true);
create policy "mallorca delete" on public.mallorca_places for delete using (true);

-- Live-Sync (Realtime) für die Tabelle aktivieren
alter publication supabase_realtime add table public.mallorca_places;
```

### c) Zugangsdaten in die App eintragen
1. In Supabase: **Project Settings → API**.
2. Dort findet ihr **Project URL** und den **anon public** Key.
3. In der App oben rechts auf **⚙️** → beide Werte einfügen → **„Verbinden & synchronisieren“**.

Fertig! Ab jetzt steht oben *„Synchronisiert ✓“* und jede Änderung erscheint
automatisch auf allen Geräten, auf denen ihr dieselben Zugangsdaten eingebt.
Auch die vorhandene Liste wird beim ersten Verbinden hochgeladen.

> **Alternativ** könnt ihr die Werte fest in `config.js` eintragen und committen –
> dann müssen sie nicht auf jedem Gerät einzeln eingegeben werden.

---

## Hinweise & Sicherheit

- Wer die App-Adresse **und** den anon-Key kennt, kann die Liste sehen und
  ändern. Für eine private Familienliste ist das in Ordnung – legt aber keine
  sensiblen Daten dort ab. (Der anon-Key ist bewusst öffentlich; die obigen
  Regeln erlauben absichtlich offenen Zugriff auf genau diese eine Tabelle.)
- **Fotos** werden vor dem Speichern automatisch verkleinert (max. 1200 px), damit
  die Datenbank klein bleibt.
- **Export/Import:** Im ⚙️-Dialog lässt sich die komplette Liste als Datei sichern
  oder wieder einspielen.
- Ohne Cloud-Zugang bleibt trotzdem alles lokal erhalten – nichts geht verloren.

---

## Dateien

| Datei | Zweck |
|-------|-------|
| `index.html` | Aufbau der App |
| `styles.css` | Sommerliches Design (Kathedrale La Seu) |
| `app.js` | Logik: Speichern, Suche, Filter, Fotos, Sync |
| `data.js` | Eure Startliste (Seed) |
| `config.js` | Optionale feste Cloud-Zugangsdaten |
| `sw.js` / `manifest.webmanifest` | Macht die App installierbar & offline-fähig |
| `icons/` | App-Icons |
