
import React, { useState } from "react";
import {
  Folder, FolderOpen, FileCode, Plus, ChevronRight,
  ChevronDown, Trash2
} from "lucide-react";

export type ExplorerFile = {
  id: string;
  name: string;
  language: string;
  content: string;
  folderId: string | null;
};

export type ExplorerFolder = {
  id: string;
  name: string;
  parentId: string | null;
};

type FileExplorerProps = {
  files: ExplorerFile[];
  folders: ExplorerFolder[];
  activeFileId: string;
  onSelectFile: (file: ExplorerFile) => void;
  onCreateFile: (folderId: string | null) => void;
  onCreateFolder: (name: string, parentId: string | null) => void;
  onDeleteFile: (file: ExplorerFile) => void;
  onMoveFile: (file: ExplorerFile, folderId: string | null) => void;
  onMoveFolder: (folder: ExplorerFolder, parentId: string | null) => void;
  onDeleteFolder: (folder: ExplorerFolder) => void;
};

export default function FileExplorer({
  files,
  folders,
  activeFileId,
  onSelectFile,
  onCreateFile,
  onCreateFolder,
  onDeleteFile,
  onMoveFile,
onMoveFolder,
onDeleteFolder
}: FileExplorerProps) {
  const [expanded, setExpanded] = useState<string[]>([]);
const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [movingFileId, setMovingFileId] = useState<string | null>(null);
  const [movingFolderId, setMovingFolderId] = useState<string | null>(null);
  const toggleFolder = (id: string) => {
    setExpanded(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    );
  };
  const [showFolderInput, setShowFolderInput] = useState(false);
const [folderName, setFolderName] = useState("");

const submitFolder = () => {
  const name = folderName.trim();

  if (!name) return;

  if (folders.some(
    folder => folder.name.toLowerCase() === name.toLowerCase()
  )) {
    window.alert("A folder with that name already exists.");
    return;
  }

  onCreateFolder(name, selectedFolderId);
  setFolderName("");
  setShowFolderInput(false);
};

 const getFolderPath = (folderId: string): string => {
  const folder = folders.find(item => item.id === folderId);
  if (!folder) return "";

  return folder.parentId
    ? `${getFolderPath(folder.parentId)} / ${folder.name}`
    : folder.name;
};
  const isFolderInside = (candidateId: string, parentId: string): boolean => {
  let current = folders.find(item => item.id === candidateId);

  while (current?.parentId) {
    if (current.parentId === parentId) return true;
    current = folders.find(item => item.id === current?.parentId);
  }

  return false;
};
  const renderFolder = (parentId: string | null): React.ReactNode => {
    const childFolders = folders.filter(
      folder => folder.parentId === parentId
    );

    const childFiles = files.filter(
      file => file.folderId === parentId
    );

    return (
      <>
        {childFolders.map(folder => {
          const isOpen = expanded.includes(folder.id);

          return (
            <div key={folder.id}>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 5px"
              }}>
                <button
  onClick={() => toggleFolder(folder.id)}
  style={{
    background: "transparent",
    color: "#e2e8f0",
    border: "none",
    padding: "4px"
  }}
>
  {isOpen
    ? <ChevronDown size={15} />
    : <ChevronRight size={15} />}
</button>
                <button
            onClick={() => setSelectedFolderId(folder.id)}
                style={{
  display: "flex",
  alignItems: "center",
  gap: 8,
  flex: 1,
  textAlign: "left",
  background: selectedFolderId === folder.id ? "#343b57" : "transparent",
borderRadius: 6,
  color: "#e2e8f0",
  border: "none",
  padding: "8px",
  width: "100%"
}}
                >
                  {isOpen
                    ? <FolderOpen size={17} />
                    : <Folder size={17} />}
                  {folder.name}
                </button>

                <button
                  title="Delete folder"
                  onClick={() => onDeleteFolder(folder)}
                >
                  <Trash2 size={14} />
                </button>
                {movingFolderId === folder.id ? (
  <select
    defaultValue=""
    onChange={event => {
      event.stopPropagation();
      onMoveFolder(folder, event.target.value || null);
      setMovingFolderId(null);
    }}
    style={{
      background: "#1e293b",
      color: "#e2e8f0",
      border: "1px solid #475569",
      borderRadius: 6,
      padding: "5px",
      maxWidth: 130
    }}
  >
    <option value="" disabled>Choose folder</option>
    <option value="">Project root</option>
    {folders
      .filter(item =>
  item.id !== folder.id &&
  !isFolderInside(item.id, folder.id)
)
      .map(item => (
        <option key={item.id} value={item.id}>
          {getFolderPath(item.id)}
        </option>
      ))}
  </select>
) : (
  <button
    onClick={() => setMovingFolderId(folder.id)}
    title="Move folder"
  >
    Move
  </button>
)}
              </div>

              {isOpen && (
                <div style={{ paddingLeft: 18 }}>
                  {renderFolder(folder.id)}
                </div>
              )}
            </div>
          );
        })}

        {childFiles.map(file => (
          <button
            key={file.id}
            onClick={() => onSelectFile(file)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              width: "100%",
              textAlign: "left",
              padding: "8px 10px",
              borderRadius: 6,
              background: file.id === activeFileId
                ? "#343b57"
                : "transparent",
              color: "inherit"
            }}
          >
            <FileCode size={16} />
            {file.name}
            <span style={{ flex: 1 }} />
           {movingFileId === file.id ? (
  <select
    defaultValue=""
    onClick={event => event.stopPropagation()}
    onChange={event => {
      event.stopPropagation();
      onMoveFile(file, event.target.value || null);
      setMovingFileId(null);
    }}
    style={{
      background: "#1e293b",
      color: "#e2e8f0",
      border: "1px solid #475569",
      borderRadius: 6,
      padding: "5px",
      maxWidth: 130
    }}
  >
    <option value="" disabled>Choose folder</option>
    <option value="">Project root</option>
    {folders.map(folder => (
      <option key={folder.id} value={folder.id}>
      {getFolderPath(folder.id)}
      </option>
    ))}
  </select>
) : (
  <span
    onClick={event => {
      event.stopPropagation();
      setMovingFileId(file.id);
    }}
    title="Move file"
    style={{ cursor: "pointer", marginRight: 10 }}
  >
    Move
  </span>
)}
            <span
              onClick={event => {
                event.stopPropagation();
                onDeleteFile(file);
              }}
              title="Delete file"
            >
              <Trash2 size={13} />
            </span>
          </button>
        ))}
      </>
    );
  };

  return (
    <section style={{
      padding: 12,
      border: "1px solid #343746",
      borderRadius: 10,
      color: "inherit"
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 12
      }}>
        <strong>EXPLORER</strong>

        <div style={{ display: "flex", gap: 8 }}>
        <button
  title="New file"
  onClick={() => onCreateFile(selectedFolderId)}
  style={{
    background: "#1e293b",
    color: "#e2e8f0",
    border: "1px solid #475569",
    borderRadius: 6,
    padding: 8
  }}
>
  <Plus size={17} />
</button>
          {!showFolderInput ? (
<button
  title="New folder"
  onClick={() => setShowFolderInput(true)}
  style={{
    background: "#1e293b",
    color: "#e2e8f0",
    border: "1px solid #475569",
    borderRadius: 6,
    padding: 8
  }}
>
  <Folder size={17} />
</button>
) : (
  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
    <input
      autoFocus
      value={folderName}
      onChange={event => setFolderName(event.target.value)}
      onKeyDown={event => {
        if (event.key === "Enter") submitFolder();
        if (event.key === "Escape") {
          setShowFolderInput(false);
          setFolderName("");
        }
      }}
      placeholder="Folder name"
    style={{
  background: "#0f172a",
  color: "#ffffff",
  border: "1px solid #64748b",
  borderRadius: 6,
  padding: "10px",
  width: 150,
  minWidth: 0,
  fontSize: 14,
  outline: "none"
}}
    />
    <button onClick={submitFolder}>Create</button>
    <button onClick={() => {
      setShowFolderInput(false);
      setFolderName("");
    }}>Cancel</button>
  </div>
)}
        </div>
      </div>

      {files.length === 0 && folders.length === 0 ? (
        <p>No files or folders yet.</p>
      ) : (
        renderFolder(null)
      )}
    </section>
  );
}
