
int leds[] = {13, 12, 11, 10, 5};

String input = "";

void setup() {
  Serial.begin(9600);

  for (int i = 0; i < 5; i++) {
    pinMode(leds[i], OUTPUT);
    digitalWrite(leds[i], LOW);
  }
}

void loop() {
  while (Serial.available() > 0) {
    char c = Serial.read();

    if (c == '\n') {
      input.trim();

      if (input.length() > 0) {
        int fingers = input.toInt();

        if (fingers >= 0 && fingers <= 5) {
          for (int i = 0; i < 5; i++) {
            digitalWrite(leds[i], i < fingers ? HIGH : LOW);
          }
        }
      }

      input = "";
    } else {
      input += c;
    }
  }
}
