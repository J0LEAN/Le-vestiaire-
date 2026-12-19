import "server-only";

// Envoi des e-mails du site (pour l'instant : « mot de passe oublié »).
// Service utilisé : Resend (gratuit jusqu'à 3 000 e-mails par mois).
// - RESEND_API_KEY : la clé donnée par Resend (commence par « re_ »).
// - EMAIL_FROM : l'expéditeur, par exemple « Le vestiaire <bonjour@levestiaire.fr> ».
//   Tant qu'aucun nom de domaine n'est vérifié chez Resend, on utilise l'adresse
//   d'essai de Resend, qui n'envoie qu'à l'adresse du compte Resend.
const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM || "Le vestiaire <onboarding@resend.dev>";

export const isEmailConfigured = Boolean(apiKey);

// Adresse publique du site, pour les liens dans les e-mails. On ne la lit pas
// dans la requête (un visiteur pourrait la falsifier).
export function siteUrl(): string {
  const configured = process.env.SITE_URL || process.env.BETTER_AUTH_URL;
  if (configured) return configured.replace(/\/+$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

type Email = { to: string; subject: string; html: string; text: string };

export async function sendEmail(email: Email): Promise<void> {
  if (!apiKey) {
    // Sans clé (en local) : on affiche l'e-mail dans le terminal.
    console.info(`[e-mail non envoyé, RESEND_API_KEY manquante] À : ${email.to}\n${email.subject}\n${email.text}`);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, ...email }),
  });
  if (!response.ok) {
    throw new Error(`Resend a refusé l'e-mail (${response.status}) : ${await response.text()}`);
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function resetPasswordEmail(name: string, link: string): Omit<Email, "to"> {
  const hello = name ? `Bonjour ${name},` : "Bonjour,";
  const text = `${hello}

Tu as demandé à changer ton mot de passe sur Le vestiaire.
Pour en choisir un nouveau, ouvre ce lien (il marche pendant 1 heure) :
${link}

Si ce n'est pas toi, ignore cet e-mail : ton mot de passe ne change pas.

Le vestiaire`;

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;background:#fdf9fa;font-family:Georgia,serif;color:#2b1a24">
  <div style="max-width:480px;margin:0 auto;padding:40px 24px">
    <p style="font-size:28px;margin:0 0 24px">Le vestiaire</p>
    <p style="font-size:16px;line-height:1.5">${escapeHtml(hello)}</p>
    <p style="font-size:16px;line-height:1.5">Tu as demandé à changer ton mot de passe. Clique sur le bouton pour en choisir un nouveau. Le lien marche pendant 1 heure.</p>
    <p style="margin:32px 0">
      <a href="${escapeHtml(link)}" style="background:#a8446a;color:#fdf9fa;text-decoration:none;padding:14px 28px;border-radius:999px;font-family:Arial,sans-serif;font-weight:bold">Choisir un nouveau mot de passe</a>
    </p>
    <p style="font-size:14px;line-height:1.5;color:#6e5d66">Si ce n'est pas toi, ignore cet e-mail : ton mot de passe ne change pas.</p>
  </div>
</body></html>`;

  return { subject: "Ton nouveau mot de passe · Le vestiaire", html, text };
}
