/**
 * MN SERVICE TECH - Générateur de Facture Proforma & Devis Officiel
 * Format imprimable et téléchargeable en PDF
 */

const ProformaGenerator = {
  // Conversion d'un montant en lettres (Français)
  numberToWordsFCFA(amount) {
    if (!amount || amount === 0) return "Zéro Franc CFA";

    const unites = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
    const dizaines = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante-dix", "quatre-vingt", "quatre-vingt-dix"];
    const particuliers = {
      11: "onze", 12: "douze", 13: "treize", 14: "quatorze", 15: "quinze", 16: "seize",
      71: "soixante-onze", 72: "soixante-douze", 73: "soixante-treize", 74: "soixante-quatorze",
      75: "soixante-quinze", 76: "soixante-seize",
      91: "quatre-vingt-onze", 92: "quatre-vingt-douze", 93: "quatre-vingt-treize",
      94: "quatre-vingt-quatorze", 95: "quatre-vingt-quinze", 96: "quatre-vingt-seize"
    };

    function convertGroup(n) {
      let str = "";
      const c = Math.floor(n / 100);
      const d = Math.floor((n % 100) / 10);
      const u = n % 10;
      const du = n % 100;

      if (c > 0) {
        if (c === 1) str += "cent ";
        else str += unites[c] + " cent ";
      }

      if (du > 0) {
        if (particuliers[du]) {
          str += particuliers[du];
        } else if (d === 8 && u === 0) {
          str += "quatre-vingts";
        } else if (d > 0) {
          str += dizaines[d] + (u === 1 && d !== 8 ? " et " : (u > 0 ? "-" : "")) + (u > 0 ? unites[u] : "");
        } else {
          str += unites[u];
        }
      }
      return str.trim();
    }

    let n = Math.floor(amount);
    let result = "";

    const millions = Math.floor(n / 1000000);
    n %= 1000000;
    const milliers = Math.floor(n / 1000);
    const reste = n % 1000;

    if (millions > 0) {
      result += (millions === 1 ? "un million " : convertGroup(millions) + " millions ");
    }
    if (milliers > 0) {
      result += (milliers === 1 ? "mille " : convertGroup(milliers) + " mille ");
    }
    if (reste > 0) {
      result += convertGroup(reste);
    }

    result = result.trim();
    // Capitalize premier caractère
    result = result.charAt(0).toUpperCase() + result.slice(1);
    return result + " Francs CFA";
  },

  // Génération de la vue HTML du devis
  generateHTML(quote) {
    const formattedDate = new Date(quote.date || Date.now()).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });

    const validityDate = new Date(new Date(quote.date || Date.now()).getTime() + 30 * 86400000).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });

    const rowsHTML = (quote.items && quote.items.length > 0)
      ? quote.items.map((item, idx) => `
          <tr class="border-b border-slate-200">
            <td class="py-3 px-4 text-center font-semibold text-slate-500">${idx + 1}</td>
            <td class="py-3 px-4 text-slate-800">
              <span class="font-bold block">${Store.escapeHtml(item.name)}</span>
              ${item.desc ? `<span class="text-xs text-slate-500">${Store.escapeHtml(item.desc)}</span>` : ""}
            </td>
            <td class="py-3 px-4 text-center text-slate-700">${item.quantity}</td>
            <td class="py-3 px-4 text-right text-slate-700 font-mono">${Store.formatFCFA(item.unitPrice)}</td>
            <td class="py-3 px-4 text-right text-slate-900 font-mono font-bold">${Store.formatFCFA(item.unitPrice * item.quantity)}</td>
          </tr>
        `).join("")
      : `
          <tr class="border-b border-slate-200">
            <td class="py-3 px-4 text-center font-semibold text-slate-500">1</td>
            <td class="py-3 px-4 text-slate-800">
              <span class="font-bold block">${Store.escapeHtml(quote.serviceType || "Prestation de service informatique")}</span>
              <span class="text-xs text-slate-500 whitespace-pre-line">${Store.escapeHtml(quote.details || "Détails et cahier des charges convenus.")}</span>
            </td>
            <td class="py-3 px-4 text-center text-slate-700">1</td>
            <td class="py-3 px-4 text-right text-slate-700 font-mono">${Store.formatFCFA(quote.estimatedTotal)}</td>
            <td class="py-3 px-4 text-right text-slate-900 font-mono font-bold">${Store.formatFCFA(quote.estimatedTotal)}</td>
          </tr>
        `;

    const totalInWords = this.numberToWordsFCFA(quote.estimatedTotal);

    return `
      <div id="printable-proforma" class="bg-white p-6 sm:p-10 max-w-4xl mx-auto border border-slate-300 rounded-lg shadow-sm text-slate-800 print:border-none print:shadow-none print:p-0">
        
        <!-- En-tête de la facture -->
        <div class="flex flex-col sm:flex-row justify-between items-start border-b-2 border-primary-600 pb-6 gap-4">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <img src="icons/logo-mark.svg" alt="MN SERVICE TECH" class="w-12 h-12 flex-shrink-0">
              <h1 class="text-2xl font-black text-slate-900 tracking-tight">MN SERVICE TECH</h1>
            </div>
            <p class="text-xs text-blue-700 font-semibold uppercase tracking-wider">Solutions Informatiques & Maintenance B2B/B2C</p>
            <div class="mt-3 text-xs text-slate-600 space-y-1">
              <p>📍 Yamoussoukro & Abidjan, Côte d'Ivoire</p>
              <p>📞 Téléphone / WhatsApp : <strong>+225 05 46 42 88 48</strong></p>
              <p>✉️ Email : <strong>noelmagbi09@gmail.com</strong></p>
              <p class="text-slate-400">RCCM / NCC : CI-ABJ-03-2026-B12-99845</p>
            </div>
          </div>

          <div class="sm:text-right bg-slate-50 p-4 rounded-lg border border-slate-200 min-w-[240px]">
            <span class="inline-block bg-blue-100 text-blue-800 font-bold px-3 py-1 rounded text-xs uppercase tracking-wide mb-2">
              FACTURE PROFORMA
            </span>
            <p class="text-lg font-black text-slate-900 font-mono">${Store.escapeHtml(quote.id)}</p>
            <p class="text-xs text-slate-600 mt-1">Date : <span class="font-semibold text-slate-800">${formattedDate}</span></p>
            <p class="text-xs text-slate-600">Validité de l'offre : <span class="font-semibold text-slate-800">${validityDate}</span></p>
          </div>
        </div>

        <!-- Informations Client & Entreprise Destinataire -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6 p-4 rounded-lg bg-slate-50 border border-slate-200">
          <div>
            <span class="text-xs font-bold uppercase text-slate-400 tracking-wider">Émetteur :</span>
            <p class="font-bold text-slate-900 text-sm mt-1">MN SERVICE TECH - Direction Commerciale</p>
            <p class="text-xs text-slate-600">Interventions techniques & Vente de matériel</p>
            <p class="text-xs text-slate-600">Yamoussoukro / Abidjan, Côte d'Ivoire</p>
          </div>
          <div>
            <span class="text-xs font-bold uppercase text-blue-600 tracking-wider">Destinataire (Client) :</span>
            <p class="font-bold text-slate-900 text-base mt-1">${Store.escapeHtml(quote.companyName || quote.contactPerson)}</p>
            ${quote.contactPerson && quote.companyName ? `<p class="text-xs text-slate-600">Attn : <strong>${Store.escapeHtml(quote.contactPerson)}</strong></p>` : ""}
            <p class="text-xs text-slate-600">📞 Tél : ${Store.escapeHtml(quote.phone)}</p>
            <p class="text-xs text-slate-600">✉️ Email : ${Store.escapeHtml(quote.email || "Non renseigné")}</p>
            ${quote.address ? `<p class="text-xs text-slate-600">📍 Ville / Adresse : ${Store.escapeHtml(quote.address)}</p>` : ""}
            ${quote.ncc ? `<p class="text-xs text-slate-500">N° Compte Contribuable (NCC) : ${Store.escapeHtml(quote.ncc)}</p>` : ""}
          </div>
        </div>

        <!-- Tableau des Lignes de Prestation / Articles -->
        <div class="overflow-x-auto mb-6">
          <table class="w-full min-w-[600px] text-left text-sm border-collapse">
            <thead>
              <tr class="bg-slate-800 text-white uppercase text-xs tracking-wider">
                <th class="py-3 px-4 text-center w-12">N°</th>
                <th class="py-3 px-4">Désignation / Prestation</th>
                <th class="py-3 px-4 text-center w-20">Qté</th>
                <th class="py-3 px-4 text-right w-36">Prix Unitaire</th>
                <th class="py-3 px-4 text-right w-36">Montant Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHTML}
            </tbody>
          </table>
        </div>

        <!-- Totaux et Montant en Lettres -->
        <div class="flex flex-col sm:flex-row justify-between items-start gap-6 border-t-2 border-slate-200 pt-4">
          <div class="text-xs text-slate-600 max-w-sm space-y-2">
            <p class="italic text-slate-700 bg-amber-50 p-2 rounded border border-amber-200">
              <strong>Arrêté la présente facture proforma à la somme de :</strong><br>
              <span class="font-semibold text-slate-900 text-sm">${totalInWords}</span>
            </p>
            <div>
              <p class="font-bold text-slate-800 mb-1">Conditions de règlement :</p>
              <ul class="list-disc list-inside space-y-0.5 text-slate-600">
                <li>Acompte de 50% à la commande, solde à la livraison/recette.</li>
                <li>Règlement par Chèque, Virement bancaire ou Mobile Money (Wave, Orange Money).</li>
                <li>Matériel garanti conformément aux fiches constructeurs.</li>
              </ul>
            </div>
          </div>

          <div class="w-full sm:w-72 bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm space-y-2">
            <div class="flex justify-between text-slate-600">
              <span>Total Brut HT :</span>
              <span class="font-mono font-semibold">${Store.formatFCFA(quote.estimatedTotal)}</span>
            </div>
            <div class="flex justify-between text-slate-600">
              <span>TVA (Régime Simplifié) :</span>
              <span class="font-mono font-semibold">0 FCFA</span>
            </div>
            <div class="flex justify-between text-base font-black text-blue-900 border-t border-slate-300 pt-2">
              <span>NET À PAYER :</span>
              <span class="font-mono">${Store.formatFCFA(quote.estimatedTotal)}</span>
            </div>
          </div>
        </div>

        <!-- Cachet & Signature -->
        <div class="grid grid-cols-2 gap-8 mt-12 pt-6 border-t border-slate-200 text-xs">
          <div class="text-center">
            <p class="font-bold text-slate-700">Pour le Client (Bon pour Accord)</p>
            <p class="text-slate-400 mt-1">Date et Signature précédée de la mention manuscrite</p>
            <div class="h-20 border-b border-dashed border-slate-300 mt-4"></div>
          </div>
          <div class="text-center">
            <p class="font-bold text-slate-700">Pour MN SERVICE TECH</p>
            <p class="text-blue-700 font-semibold mt-1">La Direction Commerciale</p>
            <div class="h-20 flex flex-col items-center justify-center mt-4">
              <span class="inline-block border-2 border-blue-700 text-blue-700 px-4 py-1 rounded font-black tracking-widest uppercase rotate-[-6deg] opacity-80">
                MN SERVICE TECH
              </span>
            </div>
          </div>
        </div>

        <!-- Actions de sortie (cachées à l'impression) -->
        <div class="mt-8 pt-4 border-t border-slate-200 flex flex-wrap justify-end gap-3 print:hidden">
          <button onclick="window.print()" class="px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg font-bold text-sm shadow flex items-center gap-2 transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
            Imprimer / Télécharger en PDF
          </button>
          <a href="https://wa.me/${COMPANY_INFO.whatsapp}?text=${encodeURIComponent(`Bonjour MN SERVICE TECH, voici ma demande de devis proforma N° ${quote.id} pour un montant de ${Store.formatFCFA(quote.estimatedTotal)} au nom de ${quote.companyName || quote.contactPerson}. Merci de me recontacter.`)}" target="_blank" class="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-sm shadow flex items-center gap-2 transition">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.007c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86.174.086.275.072.376-.044.101-.116.433-.506.549-.68.116-.173.231-.144.39-.086s1.011.477 1.184.564.289.13.332.202c.043.073.043.419-.101.824z"/></svg>
            Envoyer sur WhatsApp
          </a>
        </div>
      </div>
    `;
  }
};
