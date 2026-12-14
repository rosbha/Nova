import { GitBranch, LayoutGrid } from "lucide-react";
import type { WhiteboardItem } from "../../types";

interface Props {
  whiteboards: WhiteboardItem[];
  onOpen: (id: number) => void;
}

export function RecentWhiteboards({ whiteboards, onOpen }: Props) {
  return (
    <section className="dashboard-section">
      <div className="section-heading"><h2>Recent whiteboards</h2></div>
      <div className="whiteboard-grid">
        {whiteboards.map((board) => {
          const Icon = board.id === 1 ? LayoutGrid : GitBranch;
          return (
            <article className="whiteboard-card" key={board.id} onClick={() => onOpen(board.id)}>
              <div className="whiteboard-icon"><Icon size={18} /></div>
              <div className="whiteboard-info">
                <strong>{board.title}</strong>
                <span>{board.nodes} nodes · {board.connectors} connectors</span>
              </div>
              <time>{board.lastEdited}</time>
            </article>
          );
        })}
      </div>
    </section>
  );
}
