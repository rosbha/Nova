import { useState } from "react";

interface NamePromptModalProps {
  onSubmit: (name: string) => void;
}

export function NamePromptModal({ onSubmit }: NamePromptModalProps) {
  const [name, setName] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
  }

  return (
    <div className="nova-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <form className="nova-modal" onSubmit={handleSubmit}>
        <h2 id="welcome-title">Welcome to Nova</h2>
        <p>What should we call you?</p>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name..."
          autoFocus
        />
        <div className="nova-modal-actions">
          <button type="submit" className="create-button" disabled={!name.trim()}>
            Continue
          </button>
        </div>
      </form>
    </div>
  );
}
