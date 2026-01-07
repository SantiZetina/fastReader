import { useState } from "react";
import SetupView from "./views/SetupView";
import ReaderView from "./views/ReaderView";

export default function App() {
  const [session, setSession] = useState(null);
  // session: { words: string[], wpm: number }

  if (!session) {
    return (
      <SetupView
        initialWpm={300}
        onStart={({ words, wpm }) => setSession({ words, wpm })}
      />
    );
  }

  return (
    <ReaderView
      words={session.words}
      initialWpm={session.wpm}
      onExit={() => setSession(null)}
    />
  );
}
