import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import {
  initialState,
  reducer,
  STORAGE_KEY,
  validateImport,
} from "./engine.js";
const Context = createContext(null);
let loadError = "";
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? validateImport(JSON.parse(raw)) : initialState();
  } catch {
    loadError =
      "Saved progress could not be loaded. Your previous file has not been overwritten. Download a backup or start a new journey.";
    return initialState();
  }
}
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load);
  const [error, setError] = useState(loadError);
  const [toast, setToast] = useState("");
  const [canSave, setCanSave] = useState(!loadError);
  useEffect(() => {
    if (!canSave) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setError("");
    } catch {
      setError(
        "Progress could not be saved on this device. Download a backup before leaving; large attachments may exceed browser storage.",
      );
    }
  }, [state, canSave]);
  useEffect(() => {
    function sync(e) {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          dispatch({ type: "IMPORT", value: JSON.parse(e.newValue) });
        } catch {
          setError(
            "Another tab saved invalid progress. This tab kept its current work.",
          );
        }
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);
  function send(action) {
    if (action.type === "RESET" || action.type === "IMPORT") setCanSave(true);
    dispatch(action);
  }
  return (
    <Context.Provider value={{ state, dispatch: send, notify: setToast }}>
      {error && (
        <div role="alert" className="save-error">
          {error}
        </div>
      )}
      {children}
      {toast && (
        <div className="toast" role="status">
          ✓ {toast}
        </div>
      )}
    </Context.Provider>
  );
}
export const useStore = () => useContext(Context);
