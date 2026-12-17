import { TopBar } from "@/components/layout-parts";
import { NewGroupForm } from "@/components/simple-forms";

export const metadata = { title: "Criar grupo" };

export default function NewGroup() {
  return (
    <>
      <TopBar title="Criar grupo" backHref="/" />
      <NewGroupForm />
    </>
  );
}
