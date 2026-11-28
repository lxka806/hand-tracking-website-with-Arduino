import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { sendFingerCount } from "./serial";

function HandTracking() {
  const videoRef = useRef(null);
  const lastCountRef = useRef(-1);

  const [count, setCount] = useState(0);
  const [status, setStatus] = useState("Initializing camera...");
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let active = true;
    let stream = null;
    let landmarker = null;
    let animationId = null;

    async function start() {
      try {
        setStatus("Loading MediaPipe...");

        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });

        if (!active) return;

        setStatus("Starting camera...");

        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: 640,
            height: 480,
            facingMode: "user"
          }
        });

        if (!active) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        const video = videoRef.current;
        video.srcObject = stream;

        await video.play();

        if (!active) return;

        setStatus("Tracking your hand!");

        function detect() {
          if (!active) return;

          animationId = requestAnimationFrame(detect);

          if (
            !videoRef.current ||
            videoRef.current.readyState < 2 ||
            !landmarker
          ) return;

          try {
            const results = landmarker.detectForVideo(
              videoRef.current,
              performance.now()
            );

            let fingers = 0;

            if (results.landmarks?.length > 0) {
              const hand = results.landmarks[0];

              const fingerTips = [8, 12, 16, 20];
              const fingerPips = [6, 10, 14, 18];

              for (let i = 0; i < 4; i++) {
                const tip = hand[fingerTips[i]];
                const pip = hand[fingerPips[i]];

                if (tip.y < pip.y) {
                  fingers++;
                }
              }

              const thumbTip = hand[4];
              const thumbJoint = hand[3];
              const indexBase = hand[5];

              const handedness =
                results.handednesses[0][0].categoryName;

              const thumbExtended =
                handedness === "Right"
                  ? thumbTip.x < thumbJoint.x &&
                    thumbTip.x < indexBase.x
                  : thumbTip.x > thumbJoint.x &&
                    thumbTip.x > indexBase.x;

              if (thumbExtended) {
                fingers++;
              }
            }

            if (fingers !== lastCountRef.current) {
              lastCountRef.current = fingers;
              setCount(fingers);

              console.log("Sending to Arduino:", fingers);

              sendFingerCount(fingers).catch(error => {
                console.error("Arduino communication error:", error);
              });
            }

          } catch (error) {
            console.error("Detection error:", error);
          }
        }

        detect();

      } catch (error) {
        console.error("Startup error:", error);

        if (active) {
          setIsError(true);
          setStatus("Error: " + error.message);
        }
      }
    }

    start();

    return () => {
      active = false;

      if (animationId) {
        cancelAnimationFrame(animationId);
      }

      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      if (landmarker) {
        landmarker.close();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl p-8 space-y-6">

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-indigo-400 bg-clip-text text-transparent">
            Hand Gesture Controller
          </h1>
          <p
            className={`text-sm font-medium ${
              isError ? "text-red-400" : "text-slate-400"
            }`}
          >
            {status}
          </p>
        </div>

        {/* Video feed */}
        <div className="relative rounded-2xl overflow-hidden ring-2 ring-white/10 shadow-lg bg-black aspect-video">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover -scale-x-100"
          />

          {/* Live badge overlay */}
          <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                isError ? "bg-red-500" : "bg-emerald-500 animate-pulse"
              }`}
            />
            <span className="text-xs font-medium text-white/90">
              {isError ? "Offline" : "Live"}
            </span>
          </div>
        </div>

        {/* Finger count card */}
        <div className="grid grid-cols-2 gap-4">
          {/* Count */}
          <div className="bg-slate-900/60 rounded-2xl p-5 border border-white/5">
            <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">
              Fingers
            </p>
            <p className="text-5xl font-black text-cyan-400 tabular-nums">
              {count}
            </p>
          </div>

          {/* LEDs active */}
          <div className="bg-slate-900/60 rounded-2xl p-5 border border-white/5 flex flex-col justify-between">
            <p className="text-xs uppercase tracking-widest text-slate-400">
              LEDs Active
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2 min-h-[28px]">
              {Array.from({ length: count }).map((_, i) => (
                <span
                  key={i}
                  className="w-4 h-4 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.7)] animate-pulse"
                />
              ))}
              {count === 0 && (
                <span className="text-slate-600 text-sm">None</span>
              )}
            </div>
          </div>
        </div>

        {/* Hint */}
        <p className="text-center text-xs text-slate-500">
          Show your hand to the camera to control the LEDs
        </p>
      </div>
    </div>
  );
}

export default HandTracking;