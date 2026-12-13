import React, { useMemo, useState } from 'react';
import { Edit3, Eye, FileText, Plus } from 'lucide-react';
import { useOs } from '../../OsContext';
import { WindowInstance } from '../../types';
import { getNode } from '../../vfs';

export const ObsidianApp: React.FC<{ win: WindowInstance }> = ({ win }) => {
  const { vfs, saveFile, notify } = useOs();
  const [selectedNote, setSelectedNote] = useState(
    win.payload?.file || '/home/omarchy/notes/omarchy-manifesto.md'
  );
  const [previewMode, setPreviewMode] = useState(true);

  const notesDir = getNode(vfs, '/home/omarchy/notes');
  const noteNames = useMemo(() => {
    if (!notesDir || notesDir.type !== 'dir' || !notesDir.children) return [];
    return Object.keys(notesDir.children)
      .filter((k) => k.endsWith('.md'))
      .sort();
  }, [notesDir]);

  const content = getNode(vfs, selectedNote)?.content ?? '';

  const createNote = () => {
    const slug = `note-${noteNames.length + 1}.md`;
    const full = `/home/omarchy/notes/${slug}`;
    saveFile(full, `# Untitled Note ${noteNames.length + 1}\n\nCaptured on iPhone Duo.\n\n- Back to [[omarchy-manifesto]]\n`);
    setSelectedNote(full);
    setPreviewMode(false);
    notify('Obsidian', 'Created Note', `~/notes/${slug}`);
  };

  const openWikiLink = (target: string) => {
    const file = target.endsWith('.md') ? target : `${target}.md`;
    const full = `/home/omarchy/notes/${file}`;
    if (getNode(vfs, full)) {
      setSelectedNote(full);
    } else {
      saveFile(full, `# ${target}\n\nNew linked note created from [[${selectedNote.split('/').pop()?.replace('.md', '')}]].\n`);
      setSelectedNote(full);
    }
  };

  const renderMarkdownLine = (line: string, idx: number) => {
    if (line.startsWith('# ')) return <h1 key={idx}>{line.slice(2)}</h1>;
    if (line.startsWith('## ')) return <h2 key={idx}>{line.slice(3)}</h2>;
    if (line.startsWith('> ')) return <blockquote key={idx}>{line.slice(2)}</blockquote>;

    const textSource = line.startsWith('- ') ? line.slice(2) : line;
    const parts = textSource.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*|`[^`]+`)/g);
    const rendered = parts.map((p, i) => {
      if (p.startsWith('[[') && p.endsWith(']]')) {
        const name = p.slice(2, -2);
        return (
          <button key={i} className="obs-wikilink" onClick={() => openWikiLink(name)}>
            {name}
          </button>
        );
      }
      if (p.startsWith('**') && p.endsWith('**')) {
        return <strong key={i}>{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith('`') && p.endsWith('`')) {
        return <code key={i}>{p.slice(1, -1)}</code>;
      }
      return <React.Fragment key={i}>{p}</React.Fragment>;
    });

    if (line.startsWith('- ')) {
      return (
        <div key={idx} className="obs-bullet">
          <span>•</span>
          <span>{rendered}</span>
        </div>
      );
    }
    if (!line.trim()) return <div key={idx} className="obs-spacer" />;
    return <p key={idx}>{rendered}</p>;
  };

  return (
    <div className="obsidian-app">
      <aside className="obs-sidebar">
        <div className="obs-side-head">
          <span>VAULT</span>
          <button onClick={createNote} title="New Note">
            <Plus size={12} />
          </button>
        </div>
        {noteNames.map((name) => {
          const full = `/home/omarchy/notes/${name}`;
          return (
            <button
              key={name}
              className={`obs-note-item ${selectedNote === full ? 'active' : ''}`}
              onClick={() => setSelectedNote(full)}
            >
              <FileText size={11} />
              <span>{name.replace(/\.md$/, '')}</span>
            </button>
          );
        })}
      </aside>

      <div className="obs-main">
        <div className="obs-toolbar">
          <span className="obs-path">{selectedNote.split('/').pop()}</span>
          <button
            className="obs-mode-btn"
            onClick={() => setPreviewMode((p) => !p)}
          >
            {previewMode ? (
              <>
                <Edit3 size={11} /> Edit
              </>
            ) : (
              <>
                <Eye size={11} /> Preview
              </>
            )}
          </button>
        </div>

        {previewMode ? (
          <div className="obs-preview">
            {content.split('\n').map((line, i) => renderMarkdownLine(line, i))}
          </div>
        ) : (
          <textarea
            className="obs-editor"
            value={content}
            onChange={(e) => saveFile(selectedNote, e.target.value)}
            spellCheck={false}
          />
        )}
      </div>
    </div>
  );
};
