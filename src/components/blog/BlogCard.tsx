"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { BlogListItem } from "@/types";

interface BlogCardProps {
  blog: BlogListItem;
  /** Position in the grid — drives the stagger delay on mount. */
  index?: number;
}

export default function BlogCard({ blog, index = 0 }: BlogCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      className="group rounded-xl border border-border bg-surface p-5 hover:border-border-bright hover:shadow-[0_0_30px_rgba(0,194,255,0.08)] transition-all duration-200"
    >
      <Link href={`/blog/${blog.slug}`} className="block">
        <div className="flex items-start gap-3 mb-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent/20 bg-accent/10">
            <FileText className="w-4 h-4 text-accent" />
          </div>
          <h2 className="text-sm font-semibold text-text-primary group-hover:text-accent transition-colors line-clamp-2 pt-1.5">
            {blog.title}
          </h2>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed line-clamp-3 mb-4">
          {blog.excerpt || "No preview available for this post."}
        </p>

        <div className="flex items-center justify-between border-t border-border pt-3.5">
          <span className="text-[11px] text-text-tertiary">
            {formatDistanceToNow(new Date(blog.created_at), { addSuffix: true })}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium text-accent opacity-0 group-hover:opacity-100 transition-opacity">
            Read <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}