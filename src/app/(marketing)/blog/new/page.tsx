"use client";

import ProtectedRoute from "@/components/shared/ProtectedRoute";
import BlogUploadForm from "@/components/blog/BlogUploadForm";

export default function NewBlogPage() {
  return (
    <ProtectedRoute requiredRole="author">
      <div className="max-w-xl mx-auto px-6 py-16">
        <h1 className="text-2xl font-bold text-text-primary mb-2">Write a Post</h1>
        <p className="text-sm text-text-secondary mb-8">
          Upload a .docx file — you&apos;ll get to preview exactly how it looks and
          edit it before it goes live.
        </p>
        <BlogUploadForm />
      </div>
    </ProtectedRoute>
  );
}