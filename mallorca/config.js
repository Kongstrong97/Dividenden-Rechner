/*
 * Optionale Cloud-Konfiguration für geräteübergreifende Synchronisierung.
 *
 * Die App funktioniert ohne diese Datei sofort (lokal auf dem Gerät gespeichert).
 * Damit Änderungen automatisch auf ALLE Geräte synchronisiert werden, gibt es
 * zwei Wege – beide nutzen einen kostenlosen Supabase-Account:
 *
 *   Weg A (empfohlen, kein Code nötig):
 *     App öffnen  ->  Zahnrad oben rechts  ->  Supabase-URL & Key eintragen  ->  Speichern.
 *
 *   Weg B (fest verdrahtet für alle):
 *     Die beiden Werte hier unten eintragen und die Datei committen.
 *
 * Eine Schritt-für-Schritt-Anleitung (inkl. der SQL für die Tabelle) steht in der README.md.
 */
window.MALLORCA_CONFIG = {
  SUPABASE_URL: '',      // z.B. 'https://xxxxxxxx.supabase.co'
  SUPABASE_ANON_KEY: '', // der öffentliche "anon"-Key aus den Supabase-Projekteinstellungen
};
