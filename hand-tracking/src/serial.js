
let port;
let writer;

export async function connectArduino() {
  try {
    port = await navigator.serial.requestPort();

    await port.open({ baudRate: 9600 });

    writer = port.writable.getWriter();

    console.log("Arduino connected!");
  } catch (error) {
    console.error("Connection failed:", error);
    throw error;
  }
}

export async function sendFingerCount(count) {
  if (!writer) {
    console.error("Arduino is not connected!");
    return;
  }

  const data = new TextEncoder().encode(count + "\n");

  await writer.write(data);
}
