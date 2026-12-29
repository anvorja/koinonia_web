import type { Purpose } from "@/features/privacy/api/privacy"

export const purposes: Record<Purpose, { title: string; text: string }> = {
  PERSONAL_DATA: {
    title: "Guardar mis datos",
    text: "La iglesia conserva lo que escribes en «Tus datos». Lo ven tú y las personas autorizadas de la iglesia.",
  },
  CHURCH_CONTACT: {
    title: "Que la iglesia me contacte",
    text: "Pueden llamarte o escribirte al teléfono que dejaste.",
  },
  COMMUNITY_PROFILE: {
    title: "Mostrar mi perfil",
    text: "Las personas verificadas ven tu nombre y tu presentación.",
  },
  COMMUNITY_NEIGHBORHOOD: {
    title: "Mostrar mi barrio",
    text: "Solo el nombre del barrio. Tu dirección nunca se muestra.",
  },
  COMMUNITY_MEMBERSHIP: {
    title: "Mostrar mi membresía y mi bautismo",
    text: "Solo lo que confirmó la iglesia: si eres miembro, desde qué año y si te bautizaste.",
  },
  COMMUNITY_TALENTS: {
    title: "Mostrar mis talentos",
    text: "Las personas verificadas encuentran lo que escribes en «Tus talentos» y pueden pedirte contacto. Tu teléfono no se muestra.",
  },
  COMMUNITY_NEARBY: {
    title: "Aparecer en Cerca de Ti",
    text: "Las personas verificadas que viven cerca ven tu nombre y un punto aproximado en el mapa, movido unos 40 metros, a veces más y a veces menos. Nunca tu casa ni tu dirección.",
  },
  ASSISTANT: {
    title: "Preguntar al asistente",
    text: "Lo que escribes se envía a la empresa que responde: Anthropic, en Estados Unidos, o DeepSeek, en China. No enviamos tu nombre ni tus datos guardados.",
  },
}
