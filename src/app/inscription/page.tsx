import type { Metadata } from "next";
import { AuthPage } from "@/components/AuthPage";

export const metadata: Metadata = { title: "Créer un compte · Le vestiaire" };

export default function InscriptionPage() {
  return (
    <AuthPage
      mode="inscription"
      title="Créer un compte"
      intro="C'est gratuit : aime tes looks préférés et garde tes tenues de côté."
    />
  );
}
