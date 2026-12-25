import type { Metadata } from "next";
import { AuthPage } from "@/components/AuthPage";

export const metadata: Metadata = { title: "Se connecter · Petit cintre" };

export default function ConnexionPage() {
  return (
    <AuthPage
      mode="connexion"
      title="Bon retour"
      intro="Connecte-toi pour retrouver tes tenues enregistrées."
    />
  );
}
