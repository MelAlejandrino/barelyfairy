interface ProductTagsProps {
  tags?: string[];
}

export default function ProductTags({ tags }: ProductTagsProps) {
  if (!tags?.length) return null;

  return (
    <div className="flex flex-wrap gap-2 pt-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-sm bg-surface-container px-2 py-1 font-mono text-[11px] tracking-[0.05em] text-on-surface-variant uppercase"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
