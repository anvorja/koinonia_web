import type { TieKind } from "@/features/family/api/family"

export const tieLabels: Record<TieKind, string> = {
  SPOUSE: "Cónyuge",
  PARENT: "Padre o madre",
  CHILD: "Hijo o hija",
  ADOPTIVE_PARENT: "Padre o madre por adopción",
  ADOPTIVE_CHILD: "Hijo o hija por adopción",
  STEP_PARENT: "Padrastro o madrastra",
  STEP_CHILD: "Hijastro o hijastra",
  SIBLING: "Hermano o hermana",
  HALF_SIBLING: "Medio hermano o media hermana",
  STEP_SIBLING: "Hermanastro o hermanastra",
  GRANDPARENT: "Abuelo o abuela",
  GRANDCHILD: "Nieto o nieta",
  GUARDIAN: "Tutor o tutora legal",
  WARD: "A mi cargo por tutela",
  CAREGIVER: "Quien me cuida",
  CARED_FOR: "A quien cuido",
  OTHER: "Otro familiar",
}

/** What an adult can be to the minor they represent, as they say it. */
export const minorTieLabels: Partial<Record<TieKind, string>> = {
  PARENT: "Padre o madre",
  ADOPTIVE_PARENT: "Padre o madre por adopción",
  STEP_PARENT: "Padrastro o madrastra",
  GRANDPARENT: "Abuelo o abuela",
  SIBLING: "Hermano o hermana mayor",
  GUARDIAN: "Tutor o tutora legal",
  CAREGIVER: "Persona que lo cuida",
  OTHER: "Otro familiar",
}
