"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/shared/ProtectedRoute";
import BlogEditablePreview from "@/components/blog/BlogEditablePreview";
import { useBlogDraft } from "@/hooks/useBlogDraft";
import { useUpdateBlogDraft } from "@/hooks/useUpdateBlogDraft";
import type { BlogParagraph } from "@/types";

export default function EditBlogDraftPage() {
  const params = useParams<{ uuid: string }>();
  const uuid = params.uuid;
  const router = useRouter();

  const { data: blog, isLoading, isError } = useBlogDraft(uuid);
  const updateDraft = useUpdateBlogDraft(uuid);

  const [title, setTitle] = useState("");
  const [paragraphs, setParagraphs] = useState<BlogParagraph[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (blog) {
      setTitle(blog.title);
      setParagraphs(blog.paragraphs);
      setIsDirty(false);
    }
  }, [blog]);

  // Already-published posts shouldn't stay on the edit screen — but the
  // redirect must happen as a side effect, not inline during render, or
  // React throws "Cannot update a component while rendering a different
  // component" (this was firing on every load of an already-published draft).
  useEffect(() => {
    if (blog?.published) {
      router.replace(`/blog/${blog.slug}`);
    }
  }, [blog, router]);

  function handleTitleChange(next: string) {
    setTitle(next);
    setIsDirty(true);
  }

  function handleParagraphChange(index: number, text: string) {
    setParagraphs((prev) => prev.map((p, i) => (i === index ? { ...p, text } : p)));
    setIsDirty(true);
  }

  async function handleSaveDraft() {
    try {
      await updateDraft.mutateAsync({ title, paragraphs });
      setIsDirty(false);
      toast.success("Draft saved.");
    } catch {
      // toast already shown by the hook's onError
    }
  }

  async function handlePublish() {
    try {
      const saved = await updateDraft.mutateAsync({ title, paragraphs, published: true });
      setIsDirty(false);
      toast.success("Post published.");
      router.push(`/blog/${saved.slug}`);
    } catch {
      // toast already shown by the hook's onError
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-sm text-text-secondary">
        Loading preview…
      </div>
    );
  }

  if (isError || !blog) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-sm text-danger">
        Couldn&apos;t load this draft. It may not exist, or you may not be its author.
      </div>
    );
  }

  if (blog.published) {
    // The redirect effect above will fire; render nothing in the meantime.
    return null;
  }

  return (
    <ProtectedRoute requiredRole="author">
      <BlogEditablePreview
        title={title}
        paragraphs={paragraphs}
        isDirty={isDirty}
        isSaving={updateDraft.isPending}
        onTitleChange={handleTitleChange}
        onParagraphChange={handleParagraphChange}
        onSaveDraft={handleSaveDraft}
        onPublish={handlePublish}
      />
    </ProtectedRoute>
  );
}
