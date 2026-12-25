import { photoLooks } from "@/data/photo-looks";
import { boutiquePhotoLooks } from "@/data/photo-looks-boutiques";
import { plusPhotoLooks } from "@/data/photo-looks-plus";
import type { Look } from "@/lib/types";
import { whyLookWorks } from "@/lib/why";

// Les looks du site : uniquement des looks en UNE photo de la tenue portée
// (src/data/photo-looks.ts et photo-looks-boutiques.ts), avec les pièces
// cliquables sur la photo. Les anciens looks en mosaïque d'articles ont été
// retirés le 2026-12-19 à la demande d'Emilie. Le 2026-12-21, plusieurs centaines de looks
// d'autres boutiques ont été ajoutés (src/data/photo-looks-plus.ts).
// Chaque look reçoit sa phrase « Pourquoi ça marche » (src/lib/why.ts).
export const looks: Look[] = [...photoLooks, ...boutiquePhotoLooks, ...plusPhotoLooks].map((l) => ({ ...l, why: whyLookWorks(l) }));
