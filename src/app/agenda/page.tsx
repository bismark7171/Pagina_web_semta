import { redirect } from "next/navigation";
// Agenda oculta temporalmente — redirige a noticias sin el anchor de agenda
export default function AgendaPage() {
  redirect("/noticias");
}
