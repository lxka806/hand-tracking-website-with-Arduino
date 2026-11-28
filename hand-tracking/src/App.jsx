
import { useState } from "react";
import { connectArduino } from "./serial";
import HandTracking from "./HandTrackig";

function App() {
  const [connected, setConnected] = useState(false);

  async function handleConnect() {
    await connectArduino();
    setConnected(true);
  }

  return (
    <div>
      {!connected ? (
        <button onClick={handleConnect}>
          Connect Arduino
        </button>
      ) : (
        <HandTracking />
      )}
    </div>
  );
}

export default App;
