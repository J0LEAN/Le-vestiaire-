import type { Metadata } from "next";
import { AuthPage } from "@/components/AuthPage";

export const metadata: Metadata = { title: "Se connecter · Le vestiaire" };

export default function ConnexionPage() {
  return (
    <AuthPage
      mode="connexion"
      title="Bon retour"
      intro="Connecte-toi pour aimer des looks et retrouver tes tenues enregistrées."
    />
  );
}
