const pl = {
  ownerPausedSubject: "Twój kod QR {slug} jest wstrzymany na czas kontroli bezpieczeństwa",
  ownerPausedBody:
    "Dzień dobry,\n\ntwój stały kod QR {link} jest wstrzymany. Powód: {reason}.\n\nW tym czasie osoby, które go skanują, widzą ostrzeżenie zamiast twojej strony. Każde wstrzymanie sprawdzamy w ciągu 24 godzin. Jeśli link jest bezpieczny, odpowiedz na tę wiadomość i daj nam znać. Jeśli strona została zhakowana lub zmieniona, napraw ją i odpowiedz, a włączymy kod ponownie.\n\nTwój kod, wydrukowane naklejki i krótki link pozostają twoje. Nic nie zostało usunięte.\n\n{brand}",
  ownerRestoredSubject: "Twój kod QR {slug} znowu działa",
  ownerRestoredBody: "Dzień dobry,\n\nkontrola bezpieczeństwa twojego kodu QR {link} jest zakończona. Kod znowu otwiera twoją stronę.\n\n{brand}",
  reasonLinkCheck: "Google oznacza otwieraną stronę jako niebezpieczną ({threats})",
  reasonReport: "ktoś zgłosił ten kod i sprawdzamy otwieraną stronę",
  reasonManual: "nasz zespół sprawdza otwieraną stronę",
  adminReportSubject: "[Zgłoszenie nadużycia] {slug} · {category} · odpowiedź do {due}",
  adminReportBody:
    "Nowe zgłoszenie nadużycia.\n\nKod: {slug}\nOtwiera: {destination}\nKategoria: {category}\nSzczegóły: {details}\nZgłaszający: {reporter}\nAutomatyczna kontrola: {check}\nObecny status kodu: {status}\n\nPodejmij decyzję w panelu administracyjnym: {adminUrl}",
  adminPausedSubject: "[Automatyczne wstrzymanie] {slug} oznaczony przez Google jako niebezpieczny",
  adminPausedBody:
    "Kod {slug} został wstrzymany automatycznie.\n\nOtwiera: {destination}\nZagrożenia: {threats}\nWłaściciel: {owner}\n\nSprawdź w ciągu 24 godzin: {adminUrl}",
  adminDigestSubject: "[Bezpieczeństwo] Otwarte zgłoszenia: {open}, ponad 24 godziny: {overdue}",
  adminDigestBody:
    "Dzienne podsumowanie bezpieczeństwa.\n\nOtwarte zgłoszenia: {open}\nPonad obiecane 24 godziny: {overdue}\nLinki sprawdzone dzisiaj: {checked}\nNowo oznaczone i wstrzymane: {paused}\nNieudane kontrole (ponowienie jutro): {errors}\n\n{adminUrl}",
  none: "brak",
};
export default pl;
