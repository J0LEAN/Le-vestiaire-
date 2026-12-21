import type { Metadata } from "next";
import Link from "next/link";
import { TextSection } from "@/components/TextSection";
import { editeur, hebergeur } from "@/data/editeur";

export const metadata: Metadata = {
  title: "Mentions légales · Petit cintre",
  description: "Qui fait Petit cintre, qui l'héberge, et comment marchent les liens vers les boutiques.",
};

const linkClass = "font-bold text-rose underline underline-offset-4";

export default function MentionsLegalesPage() {
  const { identite, contact } = editeur;
  return (
    <div className="mx-auto max-w-2xl px-5 py-12 leading-relaxed">
      <h1 className="font-serif text-4xl font-semibold tracking-tight sm:text-5xl">Mentions légales</h1>

      <TextSection title="Qui fait le site">
        {identite ? (
          <p>
            Petit cintre est édité par {identite.nom}, qui en dirige la publication.
            <br />
            {identite.adresse}
            <br />
            {identite.telephone}
            {identite.immatriculation && (
              <>
                <br />
                {identite.immatriculation}
              </>
            )}
          </p>
        ) : (
          <p>
            Petit cintre est un site personnel, édité à titre non professionnel par une seule personne. Comme la loi le
            permet (article 1-1 de la loi du 21 juin 2004), son identité n&apos;est pas affichée ici : l&apos;hébergeur
            la connaît.
          </p>
        )}
        {contact && (
          <p>
            Pour écrire au site :{" "}
            <a href={`mailto:${contact}`} className={linkClass}>
              {contact}
            </a>
          </p>
        )}
      </TextSection>

      <TextSection title="Hébergeur">
        <p>
          {hebergeur.nom}
          <br />
          {hebergeur.adresse}
          <br />
          <a href={hebergeur.site} rel="noopener" className={linkClass}>
            vercel.com
          </a>
        </p>
      </TextSection>

      <TextSection title="Prix et liens vers les boutiques">
        <p>
          Petit cintre ne vend rien. Chaque article mène au site de sa boutique : c&apos;est elle qui vend, livre et
          rembourse. Les prix sont ceux relevés à la date indiquée ; celui affiché par la boutique est le bon.
        </p>
        <p>
          Certains liens peuvent être affiliés : si tu achètes, le site peut toucher une commission, sans que tu payes
          plus cher.
        </p>
      </TextSection>

      <TextSection title="Photos et marques">
        <p>
          Les photos des articles, les noms et les logos appartiennent aux boutiques et aux marques. Petit cintre
          n&apos;a pas de lien officiel avec elles.
        </p>
      </TextSection>

      <TextSection title="Looks publiés par les membres">
        <p>
          Publie seulement des photos que tu as le droit de montrer, avec l&apos;accord des personnes qu&apos;on y voit.
          Rien de haineux, de sexuel ou d&apos;illégal. Un look qui ne respecte pas ces règles peut être retiré.
        </p>
        <p>
          Tes photos restent à toi. En les publiant, tu acceptes seulement qu&apos;elles s&apos;affichent sur le site, et
          tu peux les supprimer quand tu veux.
        </p>
        {contact && <p>Pour signaler un look ou une photo, écris à l&apos;adresse ci-dessus.</p>}
      </TextSection>

      <p className="mt-10">
        Ce que le site garde sur toi :{" "}
        <Link href="/confidentialite" className={linkClass}>
          Confidentialité
        </Link>
      </p>
    </div>
  );
}
