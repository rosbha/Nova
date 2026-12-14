import { useEffect, useState } from "react";
import { IconRail } from "./components/navigation/IconRail";
import { Sidebar } from "./components/navigation/Sidebar";
import { TitleBar } from "./components/navigation/TitleBar";
import { DashboardHeader } from "./components/dashboard/DashboardHeader";
import { SearchBar } from "./components/dashboard/SearchBar";
import { RecentDocuments } from "./components/dashboard/RecentDocuments";
import { RecentWhiteboards } from "./components/dashboard/RecentWhiteboards";
import { PinnedFavorites } from "./components/dashboard/PinnedFavorites";
import { CollectionsView } from "./components/dashboard/CollectionsView";
import { Settings } from "./components/dashboard/Settings";
import { Trash } from "./components/dashboard/Trash";
import { NamePromptModal } from "./components/dialogs/NamePromptModal";
import { SplashScreen } from "./components/common/SplashScreen";
import { EditorPage } from "./features/editor/components/EditorPage";
import { MarkdownPage } from "./features/markdown/components/MarkdownPage";
import { WhiteboardPage } from "./features/whiteboard/components/WhiteboardPage";
import { useDashboard } from "./hooks/useDashboard";
import { workspaceApi } from "./services/search-api";
import type { NavigationItem } from "./types";

const USER_NAME_KEY = "nova:user_name";

export default function App() {
  const [activeNav, setActiveNav] = useState<NavigationItem>("Home");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [ftsDocIds, setFtsDocIds] = useState<Set<number>>(new Set());
  const [ftsBoardIds, setFtsBoardIds] = useState<Set<number>>(new Set());
  const [showSplash, setShowSplash] = useState(true);
  const [toast, setToast] = useState("");
  const [userName, setUserName] = useState<string>(() => {
    try {
      return localStorage.getItem(USER_NAME_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [needsName, setNeedsName] = useState<boolean>(() => {
    try {
      return !(localStorage.getItem(USER_NAME_KEY) ?? "").trim();
    } catch {
      return true;
    }
  });

  function handleSaveUserName(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    setUserName(trimmed);
    setNeedsName(false);
    try {
      localStorage.setItem(USER_NAME_KEY, trimmed);
    } catch {
      // Ignore storage errors
    }
  }

  const {
    documents,
    collections,
    whiteboards,
    activeDocumentId,
    activeWhiteboardId,
    openDocument,
    closeDocument,
    openWhiteboard,
    closeWhiteboard,
    createWhiteboard,
    deleteWhiteboard,
    createDocument,
    toggleFavorite,
    deleteDocument,
    createCollection,
    deleteCollection,
    refreshAll,
  } = useDashboard();

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function handleCreate(type: "document" | "markdown", collection?: string) {
    createDocument(type, collection);
    notify(
      collection
        ? `Added ${type} to ${collection}`
        : type === "document"
          ? "Document created"
          : "Markdown created"
    );
  }

  function handleOpenDocument(id: number) {
    const doc = documents.find((d) => d.id === id);
    if (!doc) return;
    openDocument(id);
  }

  function handleNavigate(item: NavigationItem) {
    closeDocument();
    closeWhiteboard();
    setActiveNav(item);
  }

  const activeDocument =
    activeDocumentId !== null
      ? documents.find((doc) => doc.id === activeDocumentId) ?? null
      : null;

  const activeWhiteboard =
    activeWhiteboardId !== null
      ? whiteboards.find((wb) => wb.id === activeWhiteboardId) ?? null
      : null;

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setFtsDocIds(new Set());
      setFtsBoardIds(new Set());
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      void workspaceApi.searchItems(trimmed).then((results) => {
        if (cancelled) return;
        const docIds = new Set<number>();
        const boardIds = new Set<number>();
        for (const r of results) {
          if (r.itemType === "whiteboard") boardIds.add(r.id);
          else docIds.add(r.id);
        }
        setFtsDocIds(docIds);
        setFtsBoardIds(boardIds);
      });
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const normalizedQuery = query.trim().toLowerCase();

  const visibleDocuments = documents.filter((document) => {
    const matchesQuery =
      !normalizedQuery ||
      document.title.toLowerCase().includes(normalizedQuery) ||
      document.description.toLowerCase().includes(normalizedQuery) ||
      document.collection.toLowerCase().includes(normalizedQuery) ||
      ftsDocIds.has(document.id);

    const matchesFavorites = activeNav !== "Favorites" || document.favorite;
    return matchesQuery && matchesFavorites;
  });

  const visibleWhiteboards = whiteboards.filter((board) => {
    const inCollection = Boolean(
      board.collection && collections.includes(board.collection)
    );
    if (!inCollection) return false;
    if (!normalizedQuery) return true;
    return (
      board.title.toLowerCase().includes(normalizedQuery) ||
      (board.collection ?? "").toLowerCase().includes(normalizedQuery) ||
      ftsBoardIds.has(board.id)
    );
  });

  return (
    <div className="window-frame">
      <TitleBar />
      <div className="app-shell">
      <IconRail activeItem={activeNav} onNavigate={handleNavigate} />

      {sidebarOpen && (
        <Sidebar
          documents={documents}
          whiteboards={whiteboards}
          collections={collections}
          onCreate={handleCreate}
          onCreateWhiteboard={(collection) => {
            createWhiteboard(collection);
            notify(
              collection
                ? `Added whiteboard to ${collection}`
                : "Whiteboard created"
            );
          }}
          onOpenDocument={handleOpenDocument}
          onOpenWhiteboard={(id) => openWhiteboard(id)}
          onToggleFavorite={toggleFavorite}
          onDelete={(id) => {
            deleteDocument(id);
            notify("Document deleted");
          }}
          onDeleteWhiteboard={(id) => {
            deleteWhiteboard(id);
            notify("Whiteboard deleted");
          }}
          onCreateCollection={(name) => {
            if (createCollection(name)) {
              notify(`Created ${name} collection`);
            }
          }}
          onDeleteCollection={(name) => {
            deleteCollection(name);
            notify(`Deleted ${name} collection`);
          }}
          onSeeAllCollections={() => handleNavigate("Collections")}
          onSeeAllDocuments={() => handleNavigate("Search")}
          onCollapse={() => setSidebarOpen(false)}
        />
      )}

      <main className="main-content">
        {activeWhiteboard ? (
          <WhiteboardPage
            whiteboardId={activeWhiteboard.id}
            initialTitle={activeWhiteboard.title}
            lastEdited={activeWhiteboard.lastEdited}
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen(true)}
            onBackToDashboard={closeWhiteboard}
            onDeleteBoard={(id) => {
              deleteWhiteboard(id);
              notify("Whiteboard deleted");
            }}
            onNotify={notify}
          />
        ) : activeDocument ? (
          activeDocument.type === "document" ? (
            <EditorPage
              documentId={activeDocument.id}
              sidebarOpen={sidebarOpen}
              onToggleSidebar={() => setSidebarOpen(true)}
              onBackToDashboard={closeDocument}
              onNotify={notify}
            />
          ) : (
            <MarkdownPage
              documentId={activeDocument.id}
              sidebarOpen={sidebarOpen}
              onToggleSidebar={() => setSidebarOpen(true)}
              onBackToDashboard={closeDocument}
              onNotify={notify}
            />
          )
        ) : (
          <div className="dashboard">
            <DashboardHeader
              activePage={activeNav}
              userName={userName}
              onCreate={handleCreate}
              onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
              sidebarOpen={sidebarOpen}
            />

            {activeNav !== "Settings" && activeNav !== "Trash" && (
              <SearchBar value={query} onChange={setQuery} />
            )}

            {activeNav === "Settings" ? (
              <Settings />
            ) : activeNav === "Trash" ? (
              <Trash
                onRestored={() => void refreshAll()}
                onNotify={notify}
              />
            ) : activeNav === "Collections" ? (
              <CollectionsView
                collections={collections}
                documents={visibleDocuments}
                whiteboards={visibleWhiteboards}
                onOpenDocument={handleOpenDocument}
                onOpenWhiteboard={(id) => openWhiteboard(id)}
                onCreateDocument={handleCreate}
                onCreateWhiteboard={(collection) => {
                  createWhiteboard(collection);
                  notify(`Added whiteboard to ${collection}`);
                }}
                onToggleFavorite={toggleFavorite}
                onDeleteDocument={(id) => {
                  deleteDocument(id);
                  notify("Document deleted");
                }}
                onCreateCollection={(name) => {
                  if (createCollection(name)) {
                    notify(`Created ${name} collection`);
                  }
                }}
                onDeleteCollection={(name) => {
                  deleteCollection(name);
                  notify(`Deleted ${name} collection`);
                }}
              />
            ) : (
              <>
                {activeNav !== "Whiteboards" && (
                  <RecentDocuments
                    documents={visibleDocuments}
                    onOpen={handleOpenDocument}
                    onToggleFavorite={toggleFavorite}
                    favoritesOnly={activeNav === "Favorites"}
                    showAll={activeNav === "Search"}
                  />
                )}

                {activeNav !== "Favorites" && (
                  <RecentWhiteboards
                    whiteboards={visibleWhiteboards}
                    onOpen={(id) => openWhiteboard(id)}
                  />
                )}

                {activeNav !== "Whiteboards" && (
                  <PinnedFavorites
                    documents={visibleDocuments}
                    onOpen={handleOpenDocument}
                    onToggleFavorite={toggleFavorite}
                  />
                )}
              </>
            )}
          </div>
        )}
      </main>

      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}

      {!showSplash && needsName && <NamePromptModal onSubmit={handleSaveUserName} />}

      {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}
