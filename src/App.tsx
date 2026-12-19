
import React, { useState } from "react";
import {
  Code2, FolderOpen, Terminal, Bug, Sparkles,
  Settings, Search, Play, Plus, FileCode,
  PanelLeft, Cpu, Layers, Globe, Zap
} from "lucide-react";
import CodeEditor from "./CodeEditor";

export default function App() {
  const [active, setActive] = useState("Editor");
  const [language, setLanguage] = useState("javascript");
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

  
  const runCode = () => {
  
    if (language === "python") {
      setOutput("Starting Python environment...");

      const workerCode = `
        importScripts(
          "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js"
        );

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
              output: logs.join("\\n") ||
                "Python executed successfully."
            });
          } catch (error) {
            postMessage({
              output: "Python error: " + error.message
            });
          }
        };
      `;

      const blob = new Blob([workerCode], {
        type: "text/javascript"
      });

      const workerUrl = URL.createObjectURL(blob);
      const worker = new Worker(workerUrl);

      const timer = window.setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(workerUrl);
        setOutput("Python execution timed out.");
      }, 60000);

      worker.onmessage = (event) => {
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

    const cleanup = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      window.removeEventListener("message", handleMessage);
      frame.remove();
    };

    window.addEventListener("message", handleMessage);
    document.body.appendChild(frame);

    const timer = window.setTimeout(() => {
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
            {menu.map((item) => {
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

            <button className="new-project" onClick={() => setActive("Projects")}>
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
                CODEXA Editor
                <span className="tab-dot"></span>
              </div>

              <div className="editor-actions">
                <button onClick={() => setCode("")}>Clear</button>
                <button
                  className="run-button"
                  onClick={runCode}
                >
                  <Play size={15} />
                  Run
                </button>
              </div>
            </div>

            <CodeEditor
  code={code}
  onChange={setCode}
  onLanguageChange={setLanguage}
/>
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
