import type { Category } from "@/types";
import { getCategories } from "@/lib/api";
import { ProjectEditor } from "@/components/admin/project-editor";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  let categories: Category[] = [];
  try {
    categories = await getCategories();
  } catch {
    categories = [];
  }

  return <ProjectEditor categories={categories} />;
}
