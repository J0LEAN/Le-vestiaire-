import type { Metadata } from "next";
import { StatsChoice } from "@/components/StatsChoice";

export const metadata: Metadata = {
  title: "Confidentialité · Le vestiaire",
  description: "Ce que Le vestiaire garde, et pourquoi.",
};

export default function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-12 leading-relaxed">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Confidentialité</h1>
      <p className="mt-4 text-lg text-ink-muted">Ce que le site garde, et pourquoi.</p>

      <Section title="Sans compte">
        <p>
          Tes « j&apos;aime », tes tenues enregistrées et ta garde-robe (photos comprises) restent dans ton navigateur. Si tu crées un compte ou si tu te
          connectes, ils sont ajoutés à ton compte.
        </p>
      </Section>

      <Section title="Avec un compte">
        <p>
          Le site garde ton prénom ou pseudo, ton e-mail, ton mot de passe sous forme chiffrée, tes « j&apos;aime »,
          tes tenues, ta garde-robe avec une petite image des vêtements pris en photo, ton style si tu l&apos;enregistres, et ce que tu ajoutes à ton profil ou publies. Un cookie sert à
          garder ta connexion ouverte, rien d&apos;autre.
        </p>
      </Section>

      <Section title="Statistiques anonymes">
        <p>
          Pour savoir si le site est utile, on compte chaque jour le nombre de visites, les rubriques ouvertes, les
          visites où une tenue est enregistrée et les clics vers les boutiques. On ne garde que des totaux : pas de
          cookie, pas d&apos;adresse IP, pas d&apos;identifiant.
        </p>
        <p className="mt-3">
          Ton navigateur retient seulement la date de ta dernière visite, pour distinguer une première visite d&apos;un
          retour. Si ton navigateur demande à ne pas être suivi, rien n&apos;est compté.
        </p>
        <div className="mt-4">
          <StatsChoice />
        </div>
      </Section>

      <Section title="L'avis des copines">
        <p>
          Un vote contient les deux looks choisis et le nombre de voix, rien sur les personnes qui votent. Il est effacé
          au bout de 30 jours. Ton navigateur retient que tu as déjà voté.
        </p>
      </Section>

      <Section title="Boutiques">
        <p>
          Les photos des articles viennent des sites des boutiques. Quand tu ouvres un article, tu passes sur le site de
          la boutique, qui a ses propres règles.
        </p>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-serif text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
