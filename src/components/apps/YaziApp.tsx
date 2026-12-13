import React, { useMemo, useState } from 'react';
import { FileCode, Folder, FolderPlus, FilePlus, Trash2, ExternalLink } from 'lucide-react';
import { useOs } from '../../OsContext';
import { WindowInstance } from '../../types';
import { displayPath, getNode, normalizePath } from '../../vfs';

export const YaziApp: React.FC<{ win: WindowInstance }> = () => {
  const { vfs, saveFile, makeDir, deletePath, openApp, notify } = useOs();
  const [cwd, setCwd] = useState('/home/omarchy');
  const [selectedName, setSelectedName] = useState<string | null>('.config');

  const dirNode = getNode(vfs, cwd);
  const entries = useMemo(() => {
    if (!dirNode || dirNode.type !== 'dir' || !dirNode.children) return [];
    return Object.entries(dirNode.children).sort(([aName, a], [bName, b]) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return aName.localeCompare(bName);
    });
  }, [dirNode]);

  const activeName =
    selectedName && dirNode?.children?.[selectedName]
      ? selectedName
      : entries[0]?.[0] ?? null;

  const activePath = activeName ? normalizePath(activeName, cwd) : null;
  const activeNode = activePath ? getNode(vfs, activePath) : null;

  const parentPath = normalizePath('..', cwd);
  const parentNode = getNode(vfs, parentPath);
  const parentEntries =
    parentNode?.type === 'dir' && parentNode.children
      ? Object.entries(parentNode.children).sort(([a], [b]) => a.localeCompare(b))
      : [];

  const handleOpen = (name: string) => {
    const full = normalizePath(name, cwd);
    const node = getNode(vfs, full);
    if (!node) return;
    if (node.type === 'dir') {
      setCwd(full);
      setSelectedName(null);
    } else if (name.endsWith('.md')) {
      openApp('obsidian', { file: full });
    } else {
      openApp('neovim', { file: full });
    }
  };

  return (
    <div className="yazi-app">
      <div className="yazi-topbar">
        <span className="yazi-path">{displayPath(cwd)}</span>
        <div className="yazi-actions">
          <button
            onClick={() => {
              const name = `untitled-${Date.now().toString().slice(-3)}.txt`;
              saveFile(normalizePath(name, cwd), '# Created in Yazi\n');
              setSelectedName(name);
              notify('Yazi', 'New File', name);
            }}
            title="New File"
          >
            <FilePlus size={12} />
          </button>
          <button
            onClick={() => {
              const name = `folder-${Date.now().toString().slice(-3)}`;
              makeDir(normalizePath(name, cwd));
              setSelectedName(name);
              notify('Yazi', 'New Folder', name);
            }}
            title="New Directory"
          >
            <FolderPlus size={12} />
          </button>
          {activePath && activeName && (
            <>
              <button onClick={() => handleOpen(activeName)} title="Open Selected">
                <ExternalLink size={12} />
              </button>
              <button
                className="danger"
                onClick={() => {
                  deletePath(activePath);
                  setSelectedName(null);
                  notify('Yazi', 'Deleted', activeName);
                }}
                title="Delete Selected"
              >
                <Trash2 size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Authentic 3-Column Miller layout */}
      <div className="yazi-columns">
        {/* Col 1: Parent */}
        <div className="yazi-col parent">
          {cwd !== '/' ? (
            parentEntries.map(([name, node]) => (
              <button
                key={name}
                className={`yazi-row ${cwd.endsWith('/' + name) ? 'active' : ''}`}
                onClick={() => {
                  const full = normalizePath(name, parentPath);
                  if (node.type === 'dir') {
                    setCwd(full);
                    setSelectedName(null);
                  }
                }}
              >
                {node.type === 'dir' ? <Folder size={11} /> : <FileCode size={11} />}
                <span>{name}</span>
              </button>
            ))
          ) : (
            <div className="yazi-empty">/</div>
          )}
        </div>

        {/* Col 2: Current directory */}
        <div className="yazi-col current">
          {cwd !== '/' && (
            <button
              className="yazi-row up"
              onClick={() => {
                setCwd(parentPath);
                setSelectedName(null);
              }}
            >
              <Folder size={11} />
              <span>..</span>
            </button>
          )}
          {entries.map(([name, node]) => (
            <button
              key={name}
              className={`yazi-row ${activeName === name ? 'active' : ''}`}
              onClick={() => setSelectedName(name)}
              onDoubleClick={() => handleOpen(name)}
            >
              {node.type === 'dir' ? <Folder size={11} /> : <FileCode size={11} />}
              <span>{name}</span>
            </button>
          ))}
          {entries.length === 0 && <div className="yazi-empty">(empty)</div>}
        </div>

        {/* Col 3: Preview */}
        <div className="yazi-col preview">
          {activeNode?.type === 'file' ? (
            <pre className="yazi-preview-code">{activeNode.content || '(empty file)'}</pre>
          ) : activeNode?.type === 'dir' ? (
            <div className="yazi-preview-dir">
              {Object.keys(activeNode.children || {}).map((child) => (
                <div key={child} className="yazi-preview-item">
                  {child}
                </div>
              ))}
              {Object.keys(activeNode.children || {}).length === 0 && (
                <div className="yazi-empty">(empty folder)</div>
              )}
            </div>
          ) : (
            <div className="yazi-empty">Select a file to preview</div>
          )}
        </div>
      </div>
    </div>
  );
};
