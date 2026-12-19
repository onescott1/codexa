
import React, { useState } from "react";
import Editor from "@monaco-editor/react";

type CodeEditorProps = {
  code: string;
  onChange: (value: string) => void;
  onLanguageChange: (language: string) => void;
};

export default function CodeEditor({
  code,
  onChange,
  onLanguageChange,
}: CodeEditorProps) {
  const [language, setLanguage] = useState("javascript");

  const languages = [
    "javascript",
    "typescript",
    "python",
    "html",
    "css",
    "json",
    "java",
    "cpp",
    "c",
    "csharp",
    "go",
    "rust",
    "php",
    "sql",
  ];

  const changeLanguage = (value: string) => {
    setLanguage(value);
    onLanguageChange(value);
  };

  return (
    <div style={{ width: "100%", background: "#0b111d" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 14px",
          background: "#121b2b",
          borderBottom: "1px solid #26334a",
          color: "#a9b9d5",
          fontSize: "12px",
        }}
      >
        <span>CODEXA EDITOR</span>

        <select
          value={language}
          onChange={(event) => changeLanguage(event.target.value)}
          style={{
            background: "#172747",
            color: "#ffffff",
            border: "1px solid #304773",
            borderRadius: "6px",
            padding: "7px",
          }}
        >
          {languages.map((item) => (
            <option key={item} value={item}>
              {item.toUpperCase()}
            </option>
          ))}
        </select>
      </div>

      <Editor
        height="360px"
        width="100%"
        language={language}
        value={code}
        theme="vs-dark"
        onChange={(value) => onChange(value ?? "")}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          scrollBeyondLastLine: false,
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          formatOnPaste: true,
          formatOnType: true,
          bracketPairColorization: {
            enabled: true,
          },
        }}
      />
    </div>
  );
}
