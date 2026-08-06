import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface ProductSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ProductSearch({ value, onChange }: ProductSearchProps) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant"
        strokeWidth={1.5}
      />
      <Input
        type="search"
        placeholder="Search pieces"
        aria-label="Search pieces"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="pl-9 focus-visible:pl-[35px]"
      />
    </div>
  );
}
