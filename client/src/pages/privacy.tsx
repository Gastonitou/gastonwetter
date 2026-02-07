import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6] py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/">
          <Button variant="ghost" className="mb-6" data-testid="link-back-home">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Zurück zur Startseite
          </Button>
        </Link>
        
        <div className="bg-white rounded-2xl shadow-sm border border-primary/5 p-8">
          <h1 className="text-3xl font-serif font-bold text-primary mb-8" data-testid="text-privacy-title">
            Datenschutzerklärung
          </h1>
          
          <div className="prose prose-slate max-w-none space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">1. Verantwortlicher</h2>
              <p className="text-gray-600 leading-relaxed">
                Verantwortlich für die Datenverarbeitung auf dieser Website ist der Betreiber von Maktoub. 
                Kontaktdaten finden Sie in unserem <Link href="/impressum" className="text-primary hover:underline">Impressum</Link>.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">2. Erhebung und Speicherung personenbezogener Daten</h2>
              <p className="text-gray-600 leading-relaxed">
                Bei der Registrierung und Nutzung von Maktoub erheben wir folgende Daten:
              </p>
              <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
                <li>E-Mail-Adresse</li>
                <li>Name und Alter</li>
                <li>Standort (Stadt/Land)</li>
                <li>Profilfotos und -informationen</li>
                <li>Präferenzen bezüglich Religiosität und Beziehungsabsichten</li>
                <li>Nachrichten innerhalb der App</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">3. Zweck der Datenverarbeitung</h2>
              <p className="text-gray-600 leading-relaxed">
                Ihre Daten werden ausschließlich für folgende Zwecke verwendet:
              </p>
              <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
                <li>Bereitstellung des Dating-Services und Matching-Funktionen</li>
                <li>Kommunikation zwischen Nutzern</li>
                <li>Verbesserung unserer Dienste</li>
                <li>Gewährleistung der Sicherheit der Plattform</li>
                <li>Abwicklung von Premium-Abonnements (über Stripe)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">4. Datenweitergabe an Dritte</h2>
              <p className="text-gray-600 leading-relaxed">
                Wir geben Ihre Daten nur in folgenden Fällen weiter:
              </p>
              <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
                <li><strong>Stripe:</strong> Für die Zahlungsabwicklung bei Premium-Abonnements</li>
                <li><strong>Hosting-Provider:</strong> Zur technischen Bereitstellung der Plattform</li>
                <li><strong>Behörden:</strong> Bei gesetzlicher Verpflichtung</li>
              </ul>
              <p className="text-gray-600 leading-relaxed mt-2">
                Ihre Profilinformationen werden anderen Nutzern nur gemäß Ihren Einstellungen angezeigt.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">5. Datensicherheit</h2>
              <p className="text-gray-600 leading-relaxed">
                Wir setzen technische und organisatorische Sicherheitsmaßnahmen ein, um Ihre Daten zu schützen:
              </p>
              <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
                <li>SSL/TLS-Verschlüsselung für alle Datenübertragungen</li>
                <li>Verschlüsselte Speicherung von Passwörtern</li>
                <li>Regelmäßige Sicherheitsupdates</li>
                <li>Zugangsbeschränkungen zu personenbezogenen Daten</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">6. Ihre Rechte</h2>
              <p className="text-gray-600 leading-relaxed">
                Sie haben folgende Rechte bezüglich Ihrer personenbezogenen Daten:
              </p>
              <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
                <li><strong>Auskunft:</strong> Sie können Auskunft über Ihre gespeicherten Daten verlangen</li>
                <li><strong>Berichtigung:</strong> Sie können die Korrektur unrichtiger Daten verlangen</li>
                <li><strong>Löschung:</strong> Sie können die Löschung Ihrer Daten verlangen</li>
                <li><strong>Datenübertragbarkeit:</strong> Sie können Ihre Daten in einem gängigen Format erhalten</li>
                <li><strong>Widerspruch:</strong> Sie können der Verarbeitung Ihrer Daten widersprechen</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">7. Cookies</h2>
              <p className="text-gray-600 leading-relaxed">
                Wir verwenden technisch notwendige Cookies für die Authentifizierung und Spracheinstellungen. 
                Diese Cookies sind für den Betrieb der Website erforderlich und können nicht deaktiviert werden.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">8. Speicherdauer</h2>
              <p className="text-gray-600 leading-relaxed">
                Ihre Daten werden gespeichert, solange Ihr Konto aktiv ist. Nach Löschung Ihres Kontos 
                werden Ihre personenbezogenen Daten innerhalb von 30 Tagen gelöscht, sofern keine gesetzlichen 
                Aufbewahrungspflichten bestehen.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">9. Änderungen</h2>
              <p className="text-gray-600 leading-relaxed">
                Wir behalten uns vor, diese Datenschutzerklärung anzupassen, um sie an geänderte Rechtslagen 
                oder bei Änderungen des Dienstes anzupassen. Die aktuelle Version ist stets auf dieser Seite verfügbar.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-3">10. Kontakt</h2>
              <p className="text-gray-600 leading-relaxed">
                Bei Fragen zum Datenschutz kontaktieren Sie uns bitte über die im 
                <Link href="/impressum" className="text-primary hover:underline ml-1">Impressum</Link> angegebenen Kontaktdaten.
              </p>
            </section>

            <p className="text-sm text-gray-500 mt-8 pt-6 border-t">
              Stand: Februar 2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
