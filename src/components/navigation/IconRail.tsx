import {
  Home, Search, Layers,Star,LayoutGrid, Settings,Trash2
} from "lucide-react";
import type { NavigationItem } from "../../types";

interface Props {
  activeItem: NavigationItem;
  onNavigate: (item: NavigationItem) => void;
}

const navigation: { label: NavigationItem; icon: typeof Home }[] = [
  { label: "Home", icon: Home },
  { label: "Search", icon: Search },
  { label: "Collections", icon: Layers },
  { label: "Favorites", icon: Star },
  { label: "Whiteboards", icon: LayoutGrid },
];

export function IconRail({ activeItem, onNavigate }: Props) {
  return (
    <aside className="icon-rail">
      <nav className="rail-navigation">
        {navigation.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={`rail-button ${activeItem === label ? "active" : ""}`}
            title={label}
            onClick={() => onNavigate(label)}
          >
            <Icon size={19} strokeWidth={1.8} />
          </button>
        ))}
      </nav>
      <button
        className={`rail-button settings-button ${activeItem === "Settings" ? "active" : ""}`}
        title="Settings"
        onClick={() => onNavigate("Settings")}
      >
        <Settings size={19} />
      </button>
      <button
        className={`rail-button trash-button ${activeItem === "Trash" ? "active" : ""}`}
        title="Trash"
        onClick={() => onNavigate("Trash")}
      >
        <Trash2 size={19} />
      </button>
    </aside>
  );
}
