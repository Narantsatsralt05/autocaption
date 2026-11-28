import { useEffect, useState } from "react";
import { PASSCODE_EVENT } from "./api/identity";
import { PasscodeGate } from "./components/PasscodeGate";
import { useHashRoute } from "./hooks/useHashRoute";
import { EditorPage } from "./pages/EditorPage";
import { ProjectsPage } from "./pages/ProjectsPage";

export function App() {
  const route = useHashRoute();
  const [needsPasscode, setNeedsPasscode] = useState(false);

  useEffect(() => {
    const onRequired = () => setNeedsPasscode(true);
    window.addEventListener(PASSCODE_EVENT, onRequired);
    return () => window.removeEventListener(PASSCODE_EVENT, onRequired);
  }, []);

  return (
    <div className="app">
      <header className="topbar">
        <a href="#/" className="brand">
          <span className="brand-mark" aria-hidden="true" />
          AutoCaption
        </a>
        <span className="topbar-note">Speechmatics · Cloudflare</span>
      </header>
      <main className="content">
        {needsPasscode ? (
          <PasscodeGate />
        ) : route.page === "editor" ? (
          <EditorPage key={route.projectId} id={route.projectId} />
        ) : (
          <ProjectsPage />
        )}
      </main>
    </div>
  );
}
