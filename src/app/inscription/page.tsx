import type { Metadata } from "next";
import { AuthPage } from "@/components/AuthPage";

export const metadata: Metadata = { title: "Créer un compte · Le vestiaire" };

export default function InscriptionPage() {
  return (
    <AuthPage
      mode="inscription"
      title="Créer un compte"
      intro="C'est gratuit : tu retrouves tes looks aimés et tes tenues sur tous tes appareils."
    />
  );
}
