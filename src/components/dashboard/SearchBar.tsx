import { Search } from "lucide-react";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <div className="search-wrap">
      <Search size={17} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Jump to a document, whiteboard, or command..."
        aria-label="Search documents"
      />
      <kbd>Ctrl K</kbd>
    </div>
  );
}
