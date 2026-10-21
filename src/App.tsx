import { useState } from "react";
import "./App.css";
import { EnvelopeScene } from "./scenes/EnvelopeScene";
import { CountdownScene } from "./scenes/CountdownScene";
import type { Scene } from "./scenes/types";

function App() {
  const [scene, setScene] = useState<Scene>("envelope");

  return (
    <div className="page">
      {scene === "envelope" && <EnvelopeScene onContinue={() => setScene("countdown")} />}
      {scene === "countdown" && <CountdownScene onBack={() => setScene("envelope")} />}
    </div>
  );
}

export default App;
