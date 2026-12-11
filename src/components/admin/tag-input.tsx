"use client";
import { useState } from "react";

export function TagInput({
  value,
  onChange,
  placeholder = "Ketik tag lalu Enter...",
}: {
  value: string;
  onChange: (tags: string) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");

  const tags = value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  function addTag(raw: string) {
    const tag = raw
      .replace(/,/g, "")
      .trim()
      .toLowerCase();
    if (!tag) return;
    if (!tags.includes(tag)) {
      onChange([...tags, tag].join(", "));
    }
    setInput("");
  }

  function removeTag(tag: string) {
    onChange(tags.filter((t) => t !== tag).join(", "));
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-admin-outline-variant bg-admin-surface-card px-2 py-1.5 transition-colors duration-150 focus-within:border-admin-accent focus-within:ring-2 focus-within:ring-admin-accent/20">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-admin-surface-low px-2.5 py-1 text-xs font-medium text-admin-on-surface"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-admin-on-surface-variant transition-colors duration-150 hover:text-admin-error"
              aria-label={`Hapus tag ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          className="min-w-[120px] flex-1 border-none bg-transparent px-1 py-1 text-sm text-admin-on-surface outline-none placeholder:text-admin-on-surface-variant"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(input)}
          placeholder={tags.length === 0 ? placeholder : ""}
        />
      </div>
    </div>
  );
}