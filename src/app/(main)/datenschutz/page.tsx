import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Datenschutz | Trebel Café Tribsees",
  alternates: { canonical: "/datenschutz" },
};

export default function DatenschutzPage() {
  return (
    <div className="pt-24 px-6 bg-cream min-h-screen">
      <div className="max-w-2xl mx-auto py-16">
        <h1 className="font-playfair text-3xl sm:text-4xl text-espresso mb-8">Datenschutzerklärung</h1>
        <div className="font-dm text-espresso/70 space-y-6 text-sm leading-relaxed">
          <section>
            <h2 className="font-playfair text-xl text-espresso mb-3">1. Datenschutz auf einen Blick</h2>
            <p>Personenbezogene Daten verarbeiten wir nur, wenn Sie uns eine Anfrage schicken oder soweit es für den Betrieb der Website nötig ist. Es werden keine Tracking-Tools, Cookies oder externe Analysedienste eingesetzt.</p>
          </section>
          <section>
            <h2 className="font-playfair text-xl text-espresso mb-3">2. Tischreservierung und Buchungsanfrage</h2>
            <p>Wenn Sie einen Tisch reservieren oder eine Ferienwohnung anfragen, verarbeiten wir Ihre Angaben (Name, E-Mail-Adresse, Telefonnummer, Termin, Personenzahl und Nachricht), um Ihre Anfrage zu bearbeiten (Art. 6 Abs. 1 lit. b DSGVO). Bei Tischreservierungen schicken wir automatisch eine Eingangsbestätigung an die angegebene E-Mail-Adresse. Buchungsanfragen für die Ferienwohnungen speichern wir in unserer Buchungsverwaltung. Für andere Zwecke, etwa Werbung, verwenden wir Ihre Angaben nicht.</p>
          </section>
          <section>
            <h2 className="font-playfair text-xl text-espresso mb-3">3. Hosting</h2>
            <p>Diese Website wird bei der Vercel Inc. (USA) betrieben. Beim Aufruf einer Seite verarbeitet der Anbieter technisch notwendige Zugriffsdaten wie IP-Adresse, Zeitpunkt und aufgerufene Seite, damit die Website sicher und zuverlässig ausgeliefert werden kann (Art. 6 Abs. 1 lit. f DSGVO).</p>
          </section>
          <section>
            <h2 className="font-playfair text-xl text-espresso mb-3">4. Google Maps</h2>
            <p>Diese Website enthält Links zu Google Maps. Beim Aufruf des Links gelten die Datenschutzbestimmungen von Google (google.com/privacy).</p>
          </section>
          <section>
            <h2 className="font-playfair text-xl text-espresso mb-3">5. Ihre Rechte</h2>
            <p>Sie haben das Recht auf Auskunft, Berichtigung und Löschung Ihrer Daten. Kontakt: trebelcafe@gmx.de</p>
          </section>
        </div>
      </div>
    </div>
  );
}
