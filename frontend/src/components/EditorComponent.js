//C:\projects\Collab\frontend\src\components\EditorComponent.js
import { useEffect, useRef } from "react";
import { getSocket } from "../socket";

import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";

import { EditorView } from "@codemirror/view";
import { EditorState } from "@codemirror/state";

import debounce from "lodash.debounce";

const getLanguageExtension = (language) => {
  return language === "python"
    ? python()
    : javascript();
};

const EditorComponent = ({
  code,
  setCode,
  roomId,
  canEdit,
  language,
}) => {
  const editorRef = useRef(null);

  const viewRef = useRef(null);

  const suppressEmitRef = useRef(false);

  const debouncedEmitRef = useRef(null);

  // ---------------- SOCKET EMIT ----------------

  useEffect(() => {
    const socket = getSocket();

    debouncedEmitRef.current = debounce((value) => {
      if (!socket) return;

      socket.emit("code_change", {
        roomId,
        code: value,
      });
    }, 250);

    return () => {
      debouncedEmitRef.current?.cancel();
    };
  }, [roomId]);

  // ---------------- INIT EDITOR ----------------

  useEffect(() => {
    if (!editorRef.current) return;

    const socket = getSocket();

    if (!socket) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (!update.docChanged) return;

      const value = update.state.doc.toString();

      setCode(value);

      // prevent infinite rebroadcast loop
      if (suppressEmitRef.current) {
        suppressEmitRef.current = false;
        return;
      }

      debouncedEmitRef.current(value);
    });

    const state = EditorState.create({
      doc: code || "",

      extensions: [
        getLanguageExtension(language),

        updateListener,

        EditorView.editable.of(canEdit ?? true),
      ],
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
    };

  }, [roomId, language, canEdit]);

  // ---------------- SYNC REMOTE CODE ----------------

  useEffect(() => {
    if (!viewRef.current) return;

    const currentCode =
      viewRef.current.state.doc.toString();

    if (currentCode === code) return;

    suppressEmitRef.current = true;

    viewRef.current.dispatch({
      changes: {
        from: 0,
        to: currentCode.length,
        insert: code,
      },
    });

  }, [code]);

  return (
    <div
      ref={editorRef}
      style={{
        height: "90vh",
        overflow: "hidden",
      }}
    />
  );
};

export default EditorComponent;