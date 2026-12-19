
import React, { useState } from "react";
import {
  Code2,
  FolderOpen,
  Terminal,
  Bug,
  Sparkles,
  Settings,
  Search,
  Play,
  Plus,
  FileCode,
  PanelLeft,
  Cpu,
  Layers,
  Globe,
  Zap
} from "lucide-react";

export default function App() {
  const [active, setActive] = useState("Editor");
  const [code, setCode] = useState(
`// Welcome to CODEXA
// Your universal programming workspace

function greet() {
  console.log("Welcome to CODEXA!");
}

greet();`
  );

  const [output, setOutput] = useState("CODEXA terminal ready...");

  const menu = [
    { name: "Editor", icon: Code2 },
    { name: "Projects", icon: FolderOpen },
    { name: "Code Runner", icon: Play },
    { name: "Debugger", icon: Bug },
    { name: "AI Assistant", icon: Sparkles },
    { name: "Terminal", icon: Terminal },
    { name: "Extensions", icon: Layers }
  ];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <Code2 />
          </div>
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
          <button title="Search">
            <Search />
          </button>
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
            {menu.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  className={
                    active === item.name
                      ? "nav-item selected"
                      : "nav-item"
                  }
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

            <button
              className="nav-item"
              onClick={() => setActive("Settings")}
            >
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

            <button
              className="new-project"
              onClick={() => setActive("Projects")}
            >
              <Plus size={17} />
              New Project
            </button>
          </div>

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
                <small>ENVIRONMENT</small>
                <strong>Development</strong>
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
            <div className="panel-header">
              <div className="tab">
                <FileCode size={16} />
                main.js
                <span className="tab-dot"></span>
              </div>

              <div className="editor-actions">
                <button onClick={() => setCode("")}>
                  Clear
                </button>

                <button
                  className="run-button"
                  onClick={() =>
                    setOutput(
                      "CODEXA: Code execution interface is ready. A real execution engine will be connected next."
                    )
                  }
                >
                  <Play size={15} />
                  Run
                </button>
              </div>
            </div>

            <div className="editor-content">
              <div className="line-numbers">
                {code.split("\n").map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>

              <textarea
                spellCheck={false}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                aria-label="Code editor"
              />
            </div>
          </section>

          <section className="terminal-panel">
            <div className="terminal-heading">
              <div>
                <Terminal size={16} />
                OUTPUT / TERMINAL
              </div>

              <button onClick={() => setOutput("")}>
                Clear output
              </button>
            </div>

            <pre>{output}</pre>
          </section>

          <footer>
            <span>
              <span className="online-dot"></span>
              CODEXA Ready
            </span>

            <span>
              Universal Development Ecosystem
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
