
import React, { useEffect, useState } from "react";
import {
  Code2, FolderOpen, Terminal, Bug, Sparkles,
  Settings, Search, Play, Plus, FileCode,
  PanelLeft, Cpu, Globe, Zap, Trash2, Pencil,
  Save, FolderPlus
} from "lucide-react";
import CodeEditor from "./CodeEditor";
import FileExplorer from "./FileExplorer";
type ProjectFile = {
  id: string;
  name: string;
  language: string;
  content: string;
  folderId: string | null;
};

type ExplorerFolder = {
  id: string;
  name: string;
  parentId: string | null;
};

type Project = {
  id: string;
  name: string;
  files: ProjectFile[];
  folders: ExplorerFolder[];
};

type Workspace = {
  projects: Project[];
};

const starterWorkspace: Workspace = {
  projects: [{
    id: "project-1",
    name: "My First Project",
    files: [{
      id: "file-1",
      name: "main.js",
      language: "javascript",
      content: `// Welcome to CODEXA

function greet() {
  console.log("Welcome to CODEXA!");
}

greet();
`,
    folderId: null
}],
folders: []
  }]
};


function loadWorkspace(): Workspace {
  try {
    const saved = localStorage.getItem("codexa-workspace");

    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        const projects = parsed.projects.map((project: any) => ({
          ...project,
          folders: Array.isArray(project.folders) ? project.folders : [],
          files: Array.isArray(project.files)
            ? project.files.map((file: any) => ({
                ...file,
                folderId: file.folderId ?? null
              }))
            : []
        }));

        return { projects };
      }
    }
  } catch {
    console.warn("Could not load saved CODEXA workspace.");
  }

  return starterWorkspace;
}


function languageFromName(name: string): string {
  const extension = name.split(".").pop()?.toLowerCase();
  const languages: Record<string, string> = {
    js: "javascript",
    jsx: "javascript",
    ts: "typescript",
    tsx: "typescript",
    py: "python",
    html: "html",
    css: "css",
    json: "json",
    java: "java",
    cpp: "cpp",
    c: "c",
    cs: "csharp",
    go: "go",
    rs: "rust",
    php: "php",
    sql: "sql"
  };
  return languages[extension || ""] || "javascript";
}

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace>(loadWorkspace);
  const [activeProjectId, setActiveProjectId] = useState("project-1");
  const [activeFileId, setActiveFileId] = useState("file-1");
  const [active, setActive] = useState("Editor");
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(starterWorkspace.projects[0].files[0].content);
  const [output, setOutput] = useState("CODEXA terminal ready...");

  const currentProject =
    workspace.projects.find(p => p.id === activeProjectId) ||
    workspace.projects[0];

  const currentFile =
    currentProject?.files.find(f => f.id === activeFileId) ||
    currentProject?.files[0];

  useEffect(() => {
    localStorage.setItem("codexa-workspace", JSON.stringify(workspace));
  }, [workspace]);

  useEffect(() => {
    if (currentFile) {
      setActiveFileId(currentFile.id);
      setCode(currentFile.content);
      setLanguage(currentFile.language);
    }
  }, [activeProjectId]);

  const updateCode = (value: string) => {
    setCode(value);
    setWorkspace(previous => ({
      projects: previous.projects.map(project =>
        project.id === activeProjectId
          ? {
              ...project,
              files: project.files.map(file =>
                file.id === activeFileId
                  ? { ...file, content: value }
                  : file
              )
            }
          : project
      )
    }));
  };

  const createProject = () => {
    const name = window.prompt("Enter your new project name:");
    if (!name?.trim()) return;

    const project: Project = {
      id: String(Date.now()),
      name: name.trim(),
      files: [{
        id: String(Date.now() + 1),
        name: "main.js",
        language: "javascript",
        content: `// ${name.trim()}\nconsole.log("Hello from CODEXA!");`,
        folderId: null
      }],
folders: []
    };

    setWorkspace(previous => ({
      projects: [...previous.projects, project]
    }));
    setActiveProjectId(project.id);
    setActiveFileId(project.files[0].id);
    setCode(project.files[0].content);
    setLanguage("javascript");
    setActive("Editor");
  };

  const createFile = (folderId: string | null = null) => {
    const name = window.prompt("Enter a file name, for example app.js:");
    if (!name?.trim() || !currentProject) return;

  if (currentProject.files.some(f => f.name === name.trim() && f.folderId === folderId)) {
      window.alert("A file with that name already exists.");
      return;
    }

  const file: ProjectFile = {
  id: String(Date.now()),
  name: name.trim(),
  language: languageFromName(name.trim()),
  content: "",
  folderId
};

    setWorkspace(previous => ({
      projects: previous.projects.map(project =>
        project.id === activeProjectId
          ? { ...project, files: [...project.files, file] }
          : project
      )
    }));

    setActiveFileId(file.id);
    setCode("");
    setLanguage(file.language);
    setActive("Editor");
  };

 
const createFolder = (name: string, parentId: string | null = null) => {
  if (!currentProject || !name.trim()) return;

  const cleanName = name.trim();

  if (currentProject.folders.some(
    folder => folder.name.toLowerCase() === cleanName.toLowerCase()
  )) {
    window.alert("A folder with that name already exists.");
    return;
  }

  const folder: ExplorerFolder = {
    id: String(Date.now()),
    name: cleanName,
    parentId: parentId
  };

  setWorkspace(previous => ({
    projects: previous.projects.map(project =>
      project.id === currentProject.id
        ? {
            ...project,
            folders: [...project.folders, folder]
          }
        : project
    )
  }));
};

const deleteFolder = (folder: ExplorerFolder) => {
  if (!currentProject) return;

  if (!window.confirm(`Delete folder "${folder.name}"? Its files will be moved to the project root.`)) {
    return;
  }

  const folderIds = new Set<string>([folder.id]);

  let changed = true;
  while (changed) {
    changed = false;

    currentProject.folders.forEach(item => {
      if (item.parentId && folderIds.has(item.parentId) && !folderIds.has(item.id)) {
        folderIds.add(item.id);
        changed = true;
      }
    });
  }

  setWorkspace(previous => ({
    projects: previous.projects.map(project =>
      project.id === activeProjectId
        ? {
            ...project,
            folders: project.folders.filter(item => !folderIds.has(item.id)),
            files: project.files.map(file =>
              file.folderId && folderIds.has(file.folderId)
                ? { ...file, folderId: null }
                : file
            )
          }
        : project
    )
  }));
};

  const openFile = (file: ProjectFile) => {
    setActiveFileId(file.id);
    setCode(file.content);
    setLanguage(file.language);
    setActive("Editor");
  };

  const renameProject = (project: Project) => {
    const name = window.prompt("Rename project:", project.name);
    if (!name?.trim()) return;

    setWorkspace(previous => ({
      projects: previous.projects.map(p =>
        p.id === project.id ? { ...p, name: name.trim() } : p
      )
    }));
  };

  const renameFile = (file: ProjectFile) => {
    const name = window.prompt("Rename file:", file.name);
    if (!name?.trim()) return;

    const updatedName = name.trim();
    const updatedLanguage = languageFromName(updatedName);

    setWorkspace(previous => ({
      projects: previous.projects.map(project =>
        project.id === activeProjectId
          ? {
              ...project,
              files: project.files.map(f =>
                f.id === file.id
                  ? { ...f, name: updatedName, language: updatedLanguage }
                  : f
              )
            }
          : project
      )
    }));

    if (file.id === activeFileId) {
      setLanguage(updatedLanguage);
    }
  };

  const deleteFile = (file: ProjectFile) => {
    if (!currentProject || currentProject.files.length <= 1) {
      window.alert("A project must have at least one file.");
      return;
    }

    if (!window.confirm(`Delete ${file.name}?`)) return;

    const remaining = currentProject.files.filter(f => f.id !== file.id);

    setWorkspace(previous => ({
      projects: previous.projects.map(project =>
        project.id === activeProjectId
          ? { ...project, files: remaining }
          : project
      )
    }));

    if (file.id === activeFileId) {
      openFile(remaining[0]);
    }
  };

const moveFile = (file: ProjectFile, folderId: string | null) => {
  if (!currentProject) return;

  if (file.folderId === folderId) return;

  setWorkspace(previous => ({
    projects: previous.projects.map(project =>
      project.id === activeProjectId
        ? {
            ...project,
            files: project.files.map(item =>
              item.id === file.id
                ? { ...item, folderId }
                : item
            )
          }
        : project
    )
  }));
};
  const moveFolder = (
  folder: ExplorerFolder,
  parentId: string | null
) => {
  if (!currentProject) return;

  if (folder.id === parentId) return;

  let currentParentId = parentId;

  while (currentParentId) {
    if (currentParentId === folder.id) {
      window.alert("A folder cannot be moved inside itself.");
      return;
    }

    const parent = currentProject.folders.find(
      item => item.id === currentParentId
    );

    currentParentId = parent?.parentId || null;
  }

  if (folder.parentId === parentId) return;

  setWorkspace(previous => ({
    projects: previous.projects.map(project =>
      project.id === activeProjectId
        ? {
            ...project,
            folders: project.folders.map(item =>
              item.id === folder.id
                ? { ...item, parentId }
                : item
            )
          }
        : project
    )
  }));
};
  const deleteProject = (project: Project) => {
    if (workspace.projects.length <= 1) {
      window.alert("You must keep at least one project.");
      return;
    }

    if (!window.confirm(`Delete project "${project.name}" and its files?`)) return;

    const remaining = workspace.projects.filter(p => p.id !== project.id);

    setWorkspace({ projects: remaining });

    if (project.id === activeProjectId) {
      const next = remaining[0];
      setActiveProjectId(next.id);
      setActiveFileId(next.files[0].id);
      setCode(next.files[0].content);
      setLanguage(next.files[0].language);
      setActive("Editor");
    }
  };

  const menu = [
    { name: "Editor", icon: Code2 },
    { name: "Projects", icon: FolderOpen },
    { name: "Code Runner", icon: Play },
    { name: "Debugger", icon: Bug },
    { name: "AI Assistant", icon: Sparkles },
    { name: "Terminal", icon: Terminal },
    { name: "Extensions", icon: FolderOpen }
  ];

  const runCode = () => {
    if (language === "python") {
      setOutput("Starting Python environment...");

      const workerCode = `
        importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js");

        let pyodidePromise = loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"
        });

        onmessage = async (event) => {
          try {
            const pyodide = await pyodidePromise;
            const logs = [];

            pyodide.setStdout({
              batched: (message) => logs.push(message)
            });

            pyodide.setStderr({
              batched: (message) => logs.push("ERROR: " + message)
            });

            await pyodide.runPythonAsync(event.data);

            postMessage({
              output: logs.join("\\n") || "Python executed successfully."
            });
          } catch (error) {
            postMessage({ output: "Python error: " + error.message });
          }
        };
      `;

      const blob = new Blob([workerCode], { type: "text/javascript" });
      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);

      const timer = window.setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        setOutput("Python execution timed out.");
      }, 60000);

      worker.onmessage = event => {
        window.clearTimeout(timer);
        setOutput(event.data.output);
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
      };

      worker.onerror = () => {
        window.clearTimeout(timer);
        setOutput("Python worker failed to start.");
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
      };

      worker.postMessage(code);
      return;
    }

    if (language !== "javascript") {
      setOutput(`Execution for ${language} is not implemented yet. The editor supports this language, but its runner is still being developed.`);
      return;
    }

    setOutput("Running JavaScript...");

    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.style.display = "none";

    const userCode = JSON.stringify(code);

    frame.srcdoc = `
      <script>
        const logs = [];
        const safeConsole = {
          log: (...args) => logs.push(args.join(" ")),
          error: (...args) => logs.push("ERROR: " + args.join(" ")),
          warn: (...args) => logs.push("WARNING: " + args.join(" "))
        };

        try {
          new Function("console", ${userCode})(safeConsole);
          parent.postMessage({
            type: "codexa-result",
            output: logs.join("\\n") || "Code executed successfully."
          }, "*");
        } catch (error) {
          parent.postMessage({
            type: "codexa-error",
            output: error.message
          }, "*");
        }
      <\/script>
    `;

    let finished = false;
    let timer: number;

    const cleanup = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      window.removeEventListener("message", handleMessage);
      frame.remove();
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.source !== frame.contentWindow) return;

      if (
        event.data?.type === "codexa-result" ||
        event.data?.type === "codexa-error"
      ) {
        setOutput(event.data.output);
        cleanup();
      }
    };

    window.addEventListener("message", handleMessage);
    document.body.appendChild(frame);

    timer = window.setTimeout(() => {
      setOutput("Execution time limit exceeded.");
      cleanup();
    }, 3000);
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Code2 /></div>
          <div>
            <strong>CODEXA</strong>
            <small>UNIVERSAL IDE</small>
          </div>
        </div>

        <div className="top-center">
          <span className="online-dot"></span>
          All systems ready
        </div>

        <div className="top-actions">
          <button title="Search"><Search /></button>
          <button title="Settings" onClick={() => setActive("Settings")}>
            <Settings />
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="sidebar">
          <div className="side-heading">
            WORKSPACE <PanelLeft size={15} />
          </div>

          <nav>
            {menu.map(item => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  className={active === item.name ? "nav-item selected" : "nav-item"}
                  onClick={() => setActive(item.name)}
                >
                  <Icon size={18} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>

          <div className="side-bottom">
            <div className="upgrade">
              <Zap size={18} />
              <strong>CODEXA PRO</strong>
              <p>More power for your development journey.</p>
            </div>

            <button className="nav-item" onClick={() => setActive("Settings")}>
              <Settings size={18} />
              <span>Settings</span>
            </button>
          </div>
        </aside>

        <main className="main">
          <div className="page-heading">
            <div>
              <span className="eyebrow">DEVELOPMENT ENVIRONMENT</span>
              <h1>{active}</h1>
              <p>Your complete programming workspace.</p>
            </div>

            <button className="new-project" onClick={createProject}>
              <Plus size={17} />
              New Project
            </button>
          </div>

          {active === "Projects" ? (
            <section className="editor-panel" style={{ padding: 20 }}>
              <h2>Your Projects</h2>
              <button className="new-project" onClick={createProject}>
                <FolderPlus size={17} /> Create Project
              </button>

              {workspace.projects.map(project => (
                <div key={project.id} style={{
                  padding: 16,
                  marginTop: 14,
                  border: "1px solid #343746",
                  borderRadius: 10
                }}>
                  <h3><FolderOpen size={17} /> {project.name}</h3>
                  <p>{project.files.length} file(s)</p>

                  <button onClick={() => {
                    setActiveProjectId(project.id);
                    setActiveFileId(project.files[0].id);
                    setCode(project.files[0].content);
                    setLanguage(project.files[0].language);
                    setActive("Editor");
                  }}>
                    Open Project
                  </button>

                  <button onClick={() => renameProject(project)}>
                    <Pencil size={14} /> Rename
                  </button>

                  <button onClick={() => deleteProject(project)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              ))}
            </section>
          ) : (
            <>
              <div className="stats">
                <div className="stat">
                  <Code2 />
                  <div>
                    <small>LANGUAGES</small>
                    <strong>Multi-language</strong>
                  </div>
                </div>

                <div className="stat">
                  <Cpu />
                  <div>
                    <small>ACTIVE PROJECT</small>
                    <strong>{currentProject?.name}</strong>
                  </div>
                </div>

                <div className="stat">
                  <Globe />
                  <div>
                    <small>PLATFORM</small>
                    <strong>Universal IDE</strong>
                  </div>
                </div>
              </div>

              <section className="editor-panel">
                <FileExplorer
  files={currentProject?.files || []}
  folders={currentProject?.folders || []}
  activeFileId={activeFileId}
  onSelectFile={openFile}
  onCreateFile={createFile}
  onCreateFolder={createFolder}
  onDeleteFile={deleteFile}
  onMoveFile={moveFile}
  onMoveFolder={moveFolder}
  onDeleteFolder={deleteFolder}
/>
                <div className="panel-header">
                  <div className="tab">
                    <FileCode size={16} />
                    {currentFile?.name || "No file"}
                    <span className="tab-dot"></span>
                  </div>

                  <div className="editor-actions">
                    <button onClick={createFile}>
                      <Plus size={14} /> New File
                    </button>
                    {currentFile && (
                      <>
                        <button onClick={() => renameFile(currentFile)}>
                          <Pencil size={14} /> Rename
                        </button>
                        <button onClick={() => setCode("")}>Clear</button>
                      </>
                    )}
                    <button className="run-button" onClick={runCode}>
                      <Play size={15} /> Run
                    </button>
                  </div>
                </div>

                <div style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  padding: 10,
                  borderBottom: "1px solid #343746"
                }}>
                  {currentProject?.files.map(file => (
                    <button
                      key={file.id}
                      onClick={() => openFile(file)}
                      style={{
                        padding: "7px 10px",
                        borderRadius: 6,
                        border: "1px solid #45495b",
                        background: file.id === activeFileId ? "#343b57" : "transparent",
                        color: "inherit"
                      }}
                    >
                      <FileCode size={13} /> {file.name}
                    </button>
                  ))}
                </div>

                <CodeEditor
                  code={code}
                  onChange={updateCode}
                  onLanguageChange={setLanguage}
                />

                {currentFile && (
                  <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: 10,
                    fontSize: 12
                  }}>
                    <span>{currentProject?.name} / {currentFile.name}</span>
                    <span><Save size={13} /> Auto-save enabled</span>
                    <button onClick={() => deleteFile(currentFile)}>
                      <Trash2 size={13} /> Delete file
                    </button>
                  </div>
                )}
              </section>

              <section className="terminal-panel">
                <div className="terminal-heading">
                  <div>
                    <Terminal size={16} />
                    OUTPUT / TERMINAL
                  </div>
                  <button onClick={() => setOutput("")}>Clear output</button>
                </div>
                <pre>{output}</pre>
              </section>
            </>
          )}

          <footer>
            <span>
              <span className="online-dot"></span>
              CODEXA Ready
            </span>
            <span>Universal Development Ecosystem</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
