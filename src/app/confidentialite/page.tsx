import type { Metadata } from "next";
import Link from "next/link";
import { StatsChoice } from "@/components/StatsChoice";
import { TextSection } from "@/components/TextSection";
import { editeur } from "@/data/editeur";

export const metadata: Metadata = {
  title: "Confidentialité · Petit cintre",
  description: "Ce que Petit cintre garde, et pourquoi.",
};

const linkClass = "font-bold text-rose underline underline-offset-4";

export default function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12 leading-relaxed">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Confidentialité</h1>
      <p className="mt-4 text-lg text-ink-muted">Ce que le site garde, et pourquoi.</p>

      <TextSection title="Sans compte">
        <p>
          Tes « j&apos;aime », tes tenues enregistrées et ta garde-robe (photos comprises) restent dans ton navigateur. Si tu crées un compte ou si tu te
          connectes, ils sont ajoutés à ton compte.
        </p>
      </TextSection>

      <TextSection title="Avec un compte">
        <p>
          Le site garde ton prénom ou pseudo, ton e-mail, ton mot de passe sous forme chiffrée, tes « j&apos;aime »,
          tes tenues, ta garde-robe avec une petite image des vêtements pris en photo, ton style si tu l&apos;enregistres, et ce que tu ajoutes à ton profil ou publies. Un cookie sert à
          garder ta connexion ouverte, rien d&apos;autre.
        </p>
        <p>
          Pour chaque connexion, le site note aussi l&apos;adresse IP et le type de navigateur, pour la sécurité des
          comptes.
        </p>
        <p>
          Tout cela sert seulement à faire marcher ton compte. Ton prénom ou pseudo, ton profil et tes looks publiés sont
          visibles par tout le monde ; le reste est privé.
        </p>
      </TextSection>

      <TextSection title="Statistiques anonymes">
        <p>
          Pour savoir si le site est utile, on compte chaque jour le nombre de visites, les rubriques ouvertes, les
          visites où une tenue est enregistrée et les clics vers les boutiques. On ne garde que des totaux : pas de
          cookie, pas d&apos;adresse IP, pas d&apos;identifiant.
        </p>
        <p>
          Ton navigateur retient seulement la date de ta dernière visite, pour distinguer une première visite d&apos;un
          retour. Si ton navigateur demande à ne pas être suivi, rien n&apos;est compté.
        </p>
        <div>
          <StatsChoice />
        </div>
      </TextSection>

      <TextSection title="L'avis des copines">
        <p>
          Un vote contient les deux looks choisis et le nombre de voix, rien sur les personnes qui votent. Il est effacé
          au bout de 30 jours. Ton navigateur retient que tu as déjà voté.
        </p>
      </TextSection>

      <TextSection title="Boutiques">
        <p>
          Les photos des articles viennent des sites des boutiques. Quand tu ouvres un article, tu passes sur le site de
          la boutique, qui a ses propres règles.
        </p>
      </TextSection>

      <TextSection title="Combien de temps, et chez qui">
        <p>
          Tes données sont gardées tant que ton compte existe. Quand tu le supprimes, elles sont effacées du site tout de
          suite. Elles ne sont ni vendues, ni données à des publicitaires.
        </p>
        <p>
          Trois entreprises font fonctionner le site : Vercel (hébergement), Neon (base de données) et Resend (envoi des
          e-mails). Elles sont américaines : tes données peuvent être traitées aux États-Unis.
        </p>
      </TextSection>

      <TextSection title="Tes droits">
        <p>
          Tu peux voir et corriger tes informations, ou supprimer ton compte et tout ce qu&apos;il contient, dans{" "}
          <Link href="/compte" className={linkClass}>
            Mon compte
          </Link>
          .
        </p>
        {editeur.contact && (
          <p>
            Pour demander une copie de tes données ou poser une question, écris à{" "}
            <a href={`mailto:${editeur.contact}`} className={linkClass}>
              {editeur.contact}
            </a>
            .
          </p>
        )}
        <p>
          Si tu penses que tes droits ne sont pas respectés, tu peux te plaindre à la{" "}
          <a href="https://www.cnil.fr/fr/plaintes" rel="noopener" className={linkClass}>
            CNIL
          </a>
          .
        </p>
      </TextSection>
    </div>
  );
}
