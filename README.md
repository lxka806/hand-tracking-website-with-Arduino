# Hand Tracking with Arduino

A real-time hand tracking project that combines computer vision, web technologies, and Arduino to control LEDs using hand gestures.

## About the Project

This project uses a webcam to detect and track hand movements in real time. The website recognizes the number of raised fingers and sends the detected information to an Arduino board through serial communication.

The Arduino then controls LEDs based on the detected hand gesture.

## Technologies Used

**Frontend**
- React
- JavaScript
- MediaPipe Hand Landmarker
- Web Serial API
- CSS

**Hardware**
- Arduino
- LEDs
- Resistors
- Breadboard
- Jumper wires

## How It Works

1. The webcam captures your hand movements.
2. MediaPipe detects and tracks your hand.
3. React processes the detected finger positions.
4. The website sends information to Arduino through serial communication.
5. Arduino receives the data and controls the LEDs.

## Circuit Diagram

Here is the actual circuit I built using Arduino:

<p align="center">
  <img src="./images/Screenshot 2026-11-28 090135.png" width="700" alt="Arduino circuit setup">
</p>

## Project Structure

```text
Hand-Tracking/
│
├── src/
│   ├── HandTracking.jsx
│   ├── serial.js
│   └── App.jsx
│
├── images/
│   └── arduino-circuit.jpg
│
├── public/
├── package.json
└── README.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/lxka806/hand-tracking-website-with-Arduino.git
```

Navigate into the project:

```bash
cd hand-tracking
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Connect your Arduino to your computer and open the website in a supported browser.

## Features

- Real-time hand tracking
- Finger detection
- Webcam integration
- React-based interface
- Serial communication with Arduino
- LED control through hand gestures

## What I Learned

Through this project, I explored:

- Computer vision and hand tracking
- MediaPipe integration with React
- Real-time gesture recognition
- Communication between JavaScript and Arduino
- Hardware and software integration
- Working with electronic components and circuits

## Future Improvements

- Support for multiple hand gestures
- More advanced gesture recognition
- Control additional electronic components
- Improve tracking accuracy

---

**Built with React, MediaPipe, JavaScript & Arduino.**
