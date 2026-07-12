// src/pages/EditorPage.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import EditorComponent from "../components/EditorComponent";
import OutputConsole from "../components/editor/OutputConsole";

import { fetchWithAuth } from "../utils/api";
import { connectSocket } from "../socket";

const EditorPage = () => {
  const { roomId } = useParams();

  const [room, setRoom] = useState(null);
  const [permissions, setPermissions] = useState(null);

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");

  const [output, setOutput] = useState("");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const initialize = async () => {
      try {
        const res = await fetchWithAuth(
          `/api/rooms/${roomId}`
        );

        const data = await res.json();

        if (!res.ok) {
          alert(data.message || "Unable to load room");
          return;
        }

        setRoom(data);
        setPermissions(data.permissions);

        const token =
          localStorage.getItem("accessToken");

        connectSocket(token);

      } catch (err) {
        console.error(err);
      }
    };

    initialize();
  }, [roomId]);

  const runCode = async () => {
    try {
      setRunning(true);

      const res = await fetchWithAuth(
        "/api/code/run",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            code,
            language,
          }),
        }
      );

      const data = await res.json();

      setOutput(data.output || "");

    } catch (err) {
      console.error(err);

      setOutput(
        "Failed to execute code"
      );
    } finally {
      setRunning(false);
    }
  };

  const downloadCode = () => {
    const blob = new Blob(
      [code],
      {
        type: "text/plain",
      }
    );

    const url =
      URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      language === "python"
        ? "main.py"
        : "main.js";

    link.click();

    URL.revokeObjectURL(url);
  };

  if (!permissions) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900 text-white">
        Loading room...
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900">

      {/* HEADER */}

      <div
        className="
          flex
          items-center
          justify-between
          px-4
          py-3
          border-b
          border-gray-700
          bg-gray-800
        "
      >
        <div>
          <h2 className="text-white font-bold text-lg">
            {room?.name}
          </h2>

          <p className="text-gray-400 text-sm">
            Role: {room?.role}
          </p>
        </div>

        <div className="flex gap-3">

          <select
            value={language}
            onChange={(e) =>
              setLanguage(
                e.target.value
              )
            }
            className="
              px-3
              py-2
              rounded
              bg-gray-700
              text-white
            "
          >
            <option value="javascript">
              JavaScript
            </option>

            <option value="python">
              Python
            </option>
          </select>

          <button
            onClick={runCode}
            disabled={running}
            className="
              px-4
              py-2
              rounded
              bg-green-600
              text-white
            "
          >
            {running
              ? "Running..."
              : "Run"}
          </button>

          {permissions.canDownload && (
            <button
              onClick={downloadCode}
              className="
                px-4
                py-2
                rounded
                bg-blue-600
                text-white
              "
            >
              Download
            </button>
          )}

          {permissions.canShare && (
            <button
              className="
                px-4
                py-2
                rounded
                bg-purple-600
                text-white
              "
            >
              Share Room
            </button>
          )}

        </div>
      </div>

      {/* EDITOR */}

      <div className="flex-1">

        <EditorComponent
          roomId={roomId}
          code={code}
          setCode={setCode}
          language={language}
          canEdit={
            permissions.canEdit
          }
        />

      </div>

      {/* OUTPUT */}

      <OutputConsole
        output={output}
      />

    </div>
  );
};

export default EditorPage;