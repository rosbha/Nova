import { FileCode, FileText, PanelLeftOpen } from "lucide-react";
import type { NavigationItem, DocumentType } from "../../types";

interface Props {
  activePage: NavigationItem;
  userName: string;
  onCreate: (type: DocumentType) => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

const headings: Record<Exclude<NavigationItem, "Home">, string> = {
  Search: "Explore your space.",
  Collections: "Your collections.",
  Favorites: "Your favorites.",
  Whiteboards: "Your whiteboards.",
  Settings: "Workspace settings.",
  Trash: "Trash.",
};

export function DashboardHeader({ activePage, userName, onCreate, onToggleSidebar, sidebarOpen }: Props) {
  const homeHeading = userName.trim()
    ? `${getTimeGreeting()}, ${userName.trim()}.`
    : `${getTimeGreeting()}.`;

  const heading = activePage === "Home" ? homeHeading : headings[activePage];

  return (
    <header className="dashboard-header">
      <div className="heading-group">
        {!sidebarOpen && (
          <button
            className="icon-button restore-button"
            style={{ width: 34, height: 34 }}
            onClick={onToggleSidebar}
            title="Show sidebar"
            aria-label="Show sidebar"
          >
            <PanelLeftOpen size={21} />
          </button>
        )}
        <h1>{heading}</h1>
      </div>

      <div className="create-actions">
        <button className="create-button" onClick={() => onCreate("document")}>
          <FileText size={15} /> Document
        </button>
        <button className="create-button" onClick={() => onCreate("markdown")}>
          <FileCode size={15} /> Markdown
        </button>
      </div>
    </header>
  );
}
