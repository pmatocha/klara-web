import { notFound, permanentRedirect } from "next/navigation";
import { HomeShell } from "../../components/layout/HomeShell";

type Params = Promise<{ lang: string }>;

export default async function Page({ params }: { params: Params }) {
  const { lang } = await params;
  if (lang === "cs") permanentRedirect("/");
  if (lang !== "en") notFound();

  return <HomeShell lang={lang} />;
}
