import type { Category } from "@/types";
import { getCategories } from "@/lib/api";
import { BlogEditor } from "@/components/admin/blog-editor";

export const dynamic = "force-dynamic";

export default async function NewBlogPage() {
  let categories: Category[] = [];
  try {
    categories = await getCategories();
  } catch {
    categories = [];
  }

  return <BlogEditor categories={categories} />;
}
