import { ExperimentMetadata } from '../types';

export const EXPERIMENTS_CATALOG: ExperimentMetadata[] = [
  {
    id: 'exp-01',
    number: 1,
    title: 'Digital I/O, PWM and Actuator Interfacing',
    unitCode: 'ICTE5005',
    difficulty: 'Beginner',
    estimatedMinutes: 30,
    overview: 'Learn basic digital inputs and outputs with an Arduino UNO R3, including current-limiting resistors, push-button switches with internal pull-ups, and pulse-width modulation (PWM) for analog-like brightness control.',
    learningObjectives: [
      'Understand digital voltage thresholds (HIGH vs LOW) in 5V TTL systems.',
      'Calculate current-limiting resistor values for standard LEDs using Ohm’s Law.',
      'Configure Arduino pins using pinMode(), digitalWrite(), and digitalRead().',
      'Implement software debounce and internal pull-up resistors (INPUT_PULLUP).',
      'Generate analog voltage equivalents using 8-bit Timer PWM (analogWrite).'
    ],
    theoryContent: {
      introduction: 'Digital systems represent data using discrete voltage levels: typically 0V (LOW / binary 0) and 5V (HIGH / binary 1). When driving LEDs, an inline series resistor is mandatory to limit forward diode current ($I_f \\le 20\\text{mA}$) to prevent microcontroller port damage.',
      physicalPrinciples: 'Pulse-Width Modulation (PWM) simulates variable analog voltages by switching digital outputs between 0V and 5V at a fixed 490Hz or 980Hz frequency. The effective voltage is proportional to the duty cycle: $V_{eff} = V_{cc} \\times \\frac{\\text{Duty Cycle}}{255}$.',
      formula: {
        expression: 'R = \\frac{V_{cc} - V_f}{I_f} = \\frac{5.0\\text{V} - 2.0\\text{V}}{0.015\\text{A}} = 200\\,\\Omega \\approx 220\\,\\Omega',
        description: 'Current limiting resistor calculation for a standard red LED.'
      },
      industrialApplications: [
        'Industrial machine indicator lamps and safety beacon strobe control.',
        'Solenoid valve activation and solid-state relay gating.',
        'Variable motor speed control through H-bridge power drivers.'
      ]
    },
    requiredComponents: [
      {
        id: 'comp-uno',
        name: 'Arduino UNO R3',
        category: 'microcontroller',
        description: 'ATmega328P 8-bit MCU running at 16 MHz with 14 digital I/O pins and 6 PWM channels.',
        operatingVoltage: '5.0V DC',
        currentDraw: '45 mA nominal',
        pins: [
          { id: 'uno-5v', name: '5V', type: 'power', description: 'Regulated 5V supply output' },
          { id: 'uno-gnd', name: 'GND', type: 'ground', description: 'System common ground' },
          { id: 'uno-d13', name: 'Pin 13', type: 'digital', description: 'Digital I/O with onboard LED indicator' },
          { id: 'uno-d9', name: 'Pin 9', type: 'pwm', description: '8-bit Timer1 PWM output' },
          { id: 'uno-d2', name: 'Pin 2', type: 'digital', description: 'External interrupt 0 digital input' }
        ]
      },
      {
        id: 'comp-led',
        name: 'Diffused Red LED (5mm)',
        category: 'passive',
        description: 'Standard Gallium Arsenide phosphide light emitting diode.',
        operatingVoltage: '1.8V - 2.2V (Vf)',
        currentDraw: '15 - 20 mA max',
        pins: [
          { id: 'led-anode', name: 'Anode (+)', type: 'digital', description: 'Longer lead, connects to positive signal via resistor' },
          { id: 'led-cathode', name: 'Cathode (-)', type: 'ground', description: 'Shorter lead / flat edge, connects to GND' }
        ]
      },
      {
        id: 'comp-resistor',
        name: '220Ω 1/4W Resistor',
        category: 'passive',
        description: 'Metal film resistor (Color code: Red-Red-Brown-Gold).',
        operatingVoltage: 'Up to 250V',
        currentDraw: 'N/A (Passive)',
        pins: [
          { id: 'res-p1', name: 'Pin 1', type: 'digital', description: 'Bidirectional terminal 1' },
          { id: 'res-p2', name: 'Pin 2', type: 'digital', description: 'Bidirectional terminal 2' }
        ]
      },
      {
        id: 'comp-button',
        name: 'Tactile Push Button',
        category: 'passive',
        description: 'SPST momentary push switch for digital inputs.',
        operatingVoltage: 'Up to 12V DC',
        currentDraw: '50 mA rating',
        pins: [
          { id: 'btn-1a', name: 'Terminal 1a', type: 'digital', description: 'Switch contact pair 1' },
          { id: 'btn-2a', name: 'Terminal 2a', type: 'ground', description: 'Switch contact pair 2' }
        ]
      }
    ],
    steps: [
      {
        id: 'step-1-1',
        number: 1,
        title: 'Connect LED and Current Limiting Resistor',
        description: 'Place the 220Ω resistor on breadboard row 10. Connect one end to Arduino Pin 9 (PWM) and the other end to the LED Anode (+). Connect the LED Cathode (-) to the Breadboard GND rail.',
        warningNote: 'Never connect the LED directly between 5V and GND without a resistor; excessive current will damage the LED and MCU port!'
      },
      {
        id: 'step-1-2',
        number: 2,
        title: 'Wire the Tactile Push Button',
        description: 'Place the push button bridging the breadboard center trough. Connect Terminal 1 to Arduino Pin 2, and Terminal 2 to the GND rail.',
        warningNote: 'We will use internal pull-up mode (pinMode(2, INPUT_PULLUP)), so no external pull-up resistor is required.'
      },
      {
        id: 'step-1-3',
        number: 3,
        title: 'Flash PWM & Debounce Firmware',
        description: 'Compile the sketch.ino program to verify digital read polling and progressive PWM duty cycle stepping.'
      }
    ],
    starterCode: `// ICTE5005 - Experiment 01: Digital I/O and PWM Control
const int LED_PIN = 9;       // Timer1 PWM pin
const int BUTTON_PIN = 2;    // Tactile push button input

int brightness = 0;
int fadeAmount = 5;

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP); // Active-LOW button
  Serial.println("ICTE5005 Exp 01: Digital I/O Online.");
}

void loop() {
  int buttonState = digitalRead(BUTTON_PIN);
  
  if (buttonState == LOW) {
    // Button pressed: ramp brightness up
    analogWrite(LED_PIN, brightness);
    brightness += fadeAmount;
    if (brightness <= 0 || brightness >= 255) {
      fadeAmount = -fadeAmount;
    }
    Serial.print("LED Brightness: ");
    Serial.println(brightness);
    delay(30);
  } else {
    // Button released: hold LED at lowest idle state
    analogWrite(LED_PIN, 10);
  }
}`,
    expectedOutput: {
      description: 'The LED smoothly pulses in brightness when the button is held down. The Serial Monitor displays progressive brightness values between 0 and 255.',
      sampleSerialLog: [
        '[00:00:01.000] ICTE5005 Exp 01: Digital I/O Online.',
        '[00:00:02.100] Button Pressed! Ramp Active.',
        '[00:00:02.130] LED Brightness: 5',
        '[00:00:02.160] LED Brightness: 10',
        '[00:00:02.190] LED Brightness: 15'
      ],
      telemetryExpectedRange: { min: 0, max: 255, unit: 'PWM Duty' }
    },
    rubric: [
      { id: 'rub-1', description: 'Correct series wiring of 220Ω resistor and LED', maxPoints: 5, checkType: 'wiring' },
      { id: 'rub-2', description: 'Button properly wired to GND with internal pull-up', maxPoints: 5, checkType: 'wiring' },
      { id: 'rub-3', description: 'Firmware compiles with zero compiler warnings/errors', maxPoints: 5, checkType: 'compilation' },
      { id: 'rub-4', description: 'PWM duty cycle dynamically scales in response to input', maxPoints: 5, checkType: 'telemetry' }
    ]
  },
  {
    id: 'exp-02',
    number: 2,
    title: 'Ultrasonic Distance Measurement & Obstacle Detection',
    unitCode: 'ICTE5005',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    overview: 'Interface an HC-SR04 ultrasonic sensor with an Arduino UNO R3 to measure obstacle distance using acoustic time-of-flight. Calculate real-world metric distances and trigger automated obstacle alarms.',
    learningObjectives: [
      'Understand acoustic wave propagation speed in ambient air (approx. 343 m/s at 20°C).',
      'Generate microsecond-accurate trigger pulses using delayMicroseconds().',
      'Measure return echo pulse duration using the Arduino pulseIn() function.',
      'Derive distances from time-of-flight measurements using kinematic equations.',
      'Implement threshold-based automated obstacle collision detection.'
    ],
    theoryContent: {
      introduction: 'The HC-SR04 ultrasonic ranging module provides 2cm to 400cm of non-contact measurement. It operates by emitting an eight-cycle burst of ultrasound at 40 kHz from its transmitter transducer, and measuring the time elapsed until the reflected wave strikes the receiver transducer.',
      physicalPrinciples: 'Because sound travels out to the obstacle and bounces back, the acoustic wave travels twice the obstacle distance ($2d$). In dry air at 20°C, sound velocity $v \\approx 343\\text{ m/s} = 0.0343\\text{ cm/\\mu s}$. The round-trip time-of-flight $t$ relates to distance $d$ by:',
      formula: {
        expression: 'd = \\frac{v \\times t}{2} = \\frac{0.0343\\text{ cm/\\mu s} \\times t}{2} \\approx \\frac{t}{58.3}\\,\\text{cm}',
        description: 'Time-of-flight distance derivation where t is the echo pulse length in microseconds.'
      },
      industrialApplications: [
        'Automated Guided Vehicles (AGV) collision avoidance and navigation.',
        'Conveyor belt package height sorting and presence verification.',
        'Non-contact liquid level sensing in industrial storage vats.'
      ]
    },
    requiredComponents: [
      {
        id: 'comp-uno',
        name: 'Arduino UNO R3',
        category: 'microcontroller',
        description: 'ATmega328P 8-bit MCU running at 16 MHz.',
        operatingVoltage: '5.0V DC',
        currentDraw: '45 mA nominal',
        pins: [
          { id: 'uno-5v', name: '5V', type: 'power', description: '5V supply to HC-SR04 VCC' },
          { id: 'uno-gnd', name: 'GND', type: 'ground', description: 'Common ground to HC-SR04 GND' },
          { id: 'uno-d12', name: 'Pin 12', type: 'digital', description: 'Trigger output pulse to HC-SR04 TRIG' },
          { id: 'uno-d11', name: 'Pin 11', type: 'digital', description: 'Echo input capture from HC-SR04 ECHO' }
        ]
      },
      {
        id: 'comp-hcsr04',
        name: 'HC-SR04 Ultrasonic Sensor',
        category: 'sensor',
        description: '4-pin 40kHz ultrasonic distance measuring module.',
        operatingVoltage: '5.0V DC',
        currentDraw: '15 mA active',
        pins: [
          { id: 'hc-vcc', name: 'VCC', type: 'power', description: 'Power input (5V)' },
          { id: 'hc-trig', name: 'TRIG', type: 'digital', description: 'Trigger input pulse (10µs TTL HIGH)' },
          { id: 'hc-echo', name: 'ECHO', type: 'digital', description: 'Echo output pulse (width proportional to distance)' },
          { id: 'hc-gnd', name: 'GND', type: 'ground', description: 'Ground return' }
        ]
      },
      {
        id: 'comp-bb',
        name: 'Half-Size Solderless Breadboard',
        category: 'prototyping',
        description: '400 tie-point breadboard with dual power rails.',
        operatingVoltage: 'Up to 30V DC',
        currentDraw: 'Up to 2A rating',
        pins: []
      }
    ],
    steps: [
      {
        id: 'step-2-1',
        number: 1,
        title: 'Power Rail Connections',
        description: 'Connect Arduino 5V pin to the red positive (+) breadboard bus, and Arduino GND pin to the blue negative (-) breadboard bus.',
        pinConnections: [
          { from: 'Arduino 5V', to: 'Breadboard (+)', wireColor: 'Red' },
          { from: 'Arduino GND', to: 'Breadboard (-)', wireColor: 'Black' }
        ]
      },
      {
        id: 'step-2-2',
        number: 2,
        title: 'HC-SR04 Sensor Wiring',
        description: 'Seat the HC-SR04 in breadboard rows 10–13. Connect VCC to the 5V rail, GND to the GND rail, TRIG to Arduino Digital Pin 12, and ECHO to Arduino Digital Pin 11.',
        pinConnections: [
          { from: 'HC-SR04 VCC', to: 'Breadboard (+)', wireColor: 'Red' },
          { from: 'HC-SR04 GND', to: 'Breadboard (-)', wireColor: 'Black' },
          { from: 'HC-SR04 TRIG', to: 'Arduino Pin 12', wireColor: 'Yellow' },
          { from: 'HC-SR04 ECHO', to: 'Arduino Pin 11', wireColor: 'Blue' }
        ],
        warningNote: 'Check pin polarity carefully! Reversing VCC and GND will cause immediate sensor overheat.'
      },
      {
        id: 'step-2-3',
        number: 3,
        title: 'Compile and Execute Firmware',
        description: 'Open the code editor, inspect the trigger pulse timing, and click Compile. Start the simulation and open the Serial Monitor at 9600 baud.'
      },
      {
        id: 'step-2-4',
        number: 4,
        title: 'Obstacle Distance Interaction',
        description: 'Drag the virtual obstacle slider from 10 cm to 180 cm. Observe that the reported distance tracks the physical slider in real-time.'
      }
    ],
    starterCode: `// ICTE5005 - Experiment 02: HC-SR04 Ultrasonic Distance Sensor
const int TRIG_PIN = 12;
const int ECHO_PIN = 11;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  
  // Ensure trigger starts LOW
  digitalWrite(TRIG_PIN, LOW);
  delay(100);
  Serial.println("ICTE5005 Exp 02: Ultrasonic Radar Initialized.");
}

void loop() {
  // 1. Generate 10 microsecond trigger pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // 2. Measure return echo pulse width in microseconds
  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout

  // 3. Compute distance in centimeters: d = (t * 0.0343) / 2
  float distanceCm = duration * 0.0343 / 2.0;

  // 4. Output telemetry to Serial Monitor
  if (duration == 0 || distanceCm > 400) {
    Serial.println("Out of Range / No Echo");
  } else {
    Serial.print("Target Distance: ");
    Serial.print(distanceCm, 1);
    Serial.print(" cm | Echo: ");
    Serial.print(duration);
    Serial.println(" us");

    // Industrial collision avoidance alert
    if (distanceCm < 20.0) {
      Serial.println("[ALERT] PROXIMITY VIOLATION (< 20 cm)");
    }
  }

  delay(250);
}`,
    expectedOutput: {
      description: 'The Serial Monitor displays continuous distance measurements in centimeters alongside raw microsecond echo durations. Proximity warnings appear when the target is within 20 cm.',
      sampleSerialLog: [
        '[00:00:01.100] ICTE5005 Exp 02: Ultrasonic Radar Initialized.',
        '[00:00:01.350] Target Distance: 42.5 cm | Echo: 2478 us',
        '[00:00:01.600] Target Distance: 42.5 cm | Echo: 2478 us',
        '[00:00:01.850] Target Distance: 15.2 cm | Echo: 886 us',
        '[00:00:01.851] [ALERT] PROXIMITY VIOLATION (< 20 cm)'
      ],
      telemetryExpectedRange: { min: 2, max: 400, unit: 'cm' }
    },
    rubric: [
      { id: 'rub-2-1', description: 'Correct wiring of 5V, GND, TRIG, and ECHO to designated Arduino pins', maxPoints: 5, checkType: 'wiring' },
      { id: 'rub-2-2', description: 'Trigger pulse accurately generated with 10µs width', maxPoints: 5, checkType: 'compilation' },
      { id: 'rub-2-3', description: 'Echo pulse measured via pulseIn() and scaled using time-of-flight formula', maxPoints: 5, checkType: 'telemetry' },
      { id: 'rub-2-4', description: 'Proximity alert triggered when obstacle enters critical zone (<20cm)', maxPoints: 5, checkType: 'interaction' }
    ]
  },
  {
    id: 'exp-03',
    number: 3,
    title: 'Closed-Loop Servo Motor Position Control',
    unitCode: 'ICTE5005',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    overview: 'Drive an SG90 micro-servo using standard 50Hz PWM signals. Learn angular position control, pulse-width modulation limits (544µs to 2400µs), and robotic joint positioning.',
    learningObjectives: [
      'Understand how 50Hz (20ms period) PWM controls analog RC servo motor angles.',
      'Utilize the Arduino Servo library (Servo.h) to command positions from 0° to 180°.',
      'Interface an analog potentiometer to map 10-bit ADC readings to servo angle.',
      'Model physical servo velocity limits and gear train constraints in industrial robotics.'
    ],
    theoryContent: {
      introduction: 'Servo motors contain a DC motor, reduction gear train, position potentiometer, and closed-loop control board. Unlike continuous motors, a hobby servo rotates to a specific angular position and maintains that position against external mechanical loads.',
      physicalPrinciples: 'The servo controller samples PWM pulses every 20ms (50 Hz). A 1000µs pulse commands 0 degrees, 1500µs commands 90 degrees (center), and 2000µs commands 180 degrees.',
      formula: {
        expression: '\\theta = \\frac{T_{pulse} - 1000\\,\\mu\\text{s}}{1000\\,\\mu\\text{s}} \\times 180^\\circ',
        description: 'Linear mapping from control pulse duration to mechanical horn angle.'
      },
      industrialApplications: [
        'Robotic arm end-effector grippers and wrist joints.',
        'Conveyor diverter gates for parcel sorting.',
        'Automated camera pan-tilt gimbals.'
      ]
    },
    requiredComponents: [
      {
        id: 'comp-uno',
        name: 'Arduino UNO R3',
        category: 'microcontroller',
        description: 'ATmega328P MCU board with Timer1 hardware PWM.',
        operatingVoltage: '5.0V DC',
        currentDraw: '45 mA',
        pins: []
      },
      {
        id: 'comp-sg90',
        name: 'SG90 Micro Servo',
        category: 'actuator',
        description: '9g miniature servo motor with 180-degree rotation span.',
        operatingVoltage: '4.8V - 6.0V DC',
        currentDraw: '100 mA idle, up to 650 mA stall',
        pins: [
          { id: 'sg-gnd', name: 'GND (Brown)', type: 'ground', description: 'Motor ground' },
          { id: 'sg-vcc', name: 'VCC (Red)', type: 'power', description: 'Motor 5V power' },
          { id: 'sg-sig', name: 'Signal (Orange)', type: 'pwm', description: 'PWM position command pulse' }
        ]
      }
    ],
    steps: [],
    starterCode: `// ICTE5005 - Experiment 03: Closed-Loop Servo Position Control
#include <Servo.h>

Servo myServo;
const int SERVO_PIN = 9;

void setup() {
  Serial.begin(9600);
  myServo.attach(SERVO_PIN);
  Serial.println("ICTE5005 Exp 03: Servo Controller Initialized.");
}

void loop() {
  for (int angle = 0; angle <= 180; angle += 30) {
    myServo.write(angle);
    Serial.print("Command Angle: ");
    Serial.println(angle);
    delay(500);
  }
}`,
    expectedOutput: {
      description: 'The servo horn steps sequentially through angles 0°, 30°, 60°, 90°, 120°, 150°, and 180° with corresponding serial telemetry.',
      sampleSerialLog: ['Command Angle: 0', 'Command Angle: 90', 'Command Angle: 180']
    },
    rubric: []
  },
  {
    id: 'exp-04',
    number: 4,
    title: 'Inertial Measurement & I2C Bus Communication',
    unitCode: 'ICTE5005',
    difficulty: 'Advanced',
    estimatedMinutes: 60,
    overview: 'Interface a GY-521 MPU-6050 6-DoF inertial measurement unit over the I2C (Two-Wire) protocol. Read 3-axis accelerometer and 3-axis gyroscope raw registers to estimate robot orientation.',
    learningObjectives: [
      'Master the I2C protocol: START condition, 7-bit slave addressing (0x68), R/W bit, ACK/NACK, and STOP.',
      'Utilize the Arduino Wire.h library to execute atomic burst register reads.',
      'Convert raw 16-bit signed integer counts into physical gravitational acceleration (g) and angular velocity (°/s).',
      'Compute pitch and roll tilt angles using trigonometric acceleration vectors.'
    ],
    theoryContent: {
      introduction: 'The MPU-6050 combines a 3-axis MEMS accelerometer and a 3-axis MEMS gyroscope with an internal Digital Motion Processor (DMP). It communicates as an I2C slave at default address 0x68 on pins A4 (SDA) and A5 (SCL).',
      physicalPrinciples: 'Accelerometers measure linear acceleration including the earth gravitational vector ($1g = 9.81\\text{ m/s}^2$). Pitch ($\\theta$) and roll ($\\phi$) can be calculated from static gravity vectors.',
      formula: {
        expression: '\\text{Pitch} = \\arctan\\left(\\frac{A_x}{\\sqrt{A_y^2 + A_z^2}}\\right) \\times \\frac{180}{\\pi}',
        description: 'Trigonometric inclination angle estimation from 3-axis accelerometer readings.'
      },
      industrialApplications: [
        'Autonomous mobile robot tilt and rollover safety detection.',
        'Vibration spectral analysis on predictive maintenance motors.',
        'Human-robot collaborative interface gesture tracking.'
      ]
    },
    requiredComponents: [],
    steps: [],
    starterCode: `// ICTE5005 - Experiment 04: MPU-6050 I2C Telemetry
#include <Wire.h>

const int MPU_ADDR = 0x68;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  
  // Wake up MPU-6050 (clear SLEEP bit in PWR_MGMT_1)
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x6B); // PWR_MGMT_1 register
  Wire.write(0);    // Set to 0 to wake
  Wire.endTransmission(true);
  
  Serial.println("ICTE5005 Exp 04: MPU-6050 I2C Connected.");
}

void loop() {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B); // Starting register for Accel X
  Wire.endTransmission(false);
  Wire.requestFrom(MPU_ADDR, 6, true);
  
  int16_t ax = Wire.read() << 8 | Wire.read();
  int16_t ay = Wire.read() << 8 | Wire.read();
  int16_t az = Wire.read() << 8 | Wire.read();
  
  Serial.print("AX: "); Serial.print(ax / 16384.0);
  Serial.print(" g | AY: "); Serial.print(ay / 16384.0);
  Serial.print(" g | AZ: "); Serial.println(az / 16384.0);
  delay(200);
}`,
    expectedOutput: {
      description: 'The Serial Monitor displays 3-axis acceleration vectors in units of g, updating in real-time as the simulated tilt orientation is adjusted.',
      sampleSerialLog: ['AX: 0.00 g | AY: 0.00 g | AZ: 1.00 g']
    },
    rubric: []
  },
  {
    id: 'exp-05',
    number: 5,
    title: 'Integrated Industrial Automation Cell',
    unitCode: 'ICTE5005',
    difficulty: 'Advanced',
    estimatedMinutes: 90,
    overview: 'Combine ultrasonic proximity sensing, IMU orientation detection, and closed-loop servo actuation into a unified industrial sorting cell with real-time serial telemetry.',
    learningObjectives: [
      'Architect a non-blocking state machine using millis() timer scheduling.',
      'Fuse multi-sensor telemetry (distance + tilt) to formulate actuator decisions.',
      'Coordinate servo diverter arm actuation to sort objects based on sensor criteria.',
      'Transmit industrial supervisory telemetry packets over hardware UART.'
    ],
    theoryContent: {
      introduction: 'Modern industrial automation cells integrate distributed sensors, microcontrollers, and actuators into synchronized closed-loop systems. A non-blocking architectural pattern is essential to prevent actuator stalling while polling sensors.',
      physicalPrinciples: 'Event-driven finite state machines (FSM) transition through distinct states: IDLE -> SENSE_APPROACH -> MEASURE_METRICS -> ACTUATE_DIVERTER -> LOG_TELEMETRY.',
      formula: {
        expression: '\\Delta t = t_{now} - t_{prev} \\ge T_{interval}',
        description: 'Non-blocking task dispatch condition avoiding delay() stalls.'
      },
      industrialApplications: [
        'Automated manufacturing pick-and-place conveyor cells.',
        'High-speed logistics automated parcel sorting gates.',
        'Industrial robotic safety boundary enforcement.'
      ]
    },
    requiredComponents: [],
    steps: [],
    starterCode: `// ICTE5005 - Experiment 05: Integrated Industrial Automation Cell
// Ultrasonic Proximity + SG90 Diverter Arm + Status Telemetry
#include <Servo.h>

Servo diverterServo;
const int TRIG_PIN = 12;
const int ECHO_PIN = 11;
const int SERVO_PIN = 9;

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  diverterServo.attach(SERVO_PIN);
  diverterServo.write(0); // Home position
  Serial.println("ICTE5005 Exp 05: Automation Cell Online.");
}

void loop() {
  // 1. Measure proximity
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  long duration = pulseIn(ECHO_PIN, HIGH, 25000);
  float distance = duration * 0.0343 / 2.0;
  
  if (duration > 0 && distance < 25.0) {
    Serial.print("[CELL] Object Detected at: ");
    Serial.print(distance);
    Serial.println(" cm -> Actuating Diverter Arm to 90 deg.");
    diverterServo.write(90);
    delay(1000);
    diverterServo.write(0);
  }
  
  delay(200);
}`,
    expectedOutput: {
      description: 'When the virtual obstacle enters within 25 cm of the ultrasonic sensor, the servo diverter sweeps to 90° and logs an industrial sorting event to the telemetry console.',
      sampleSerialLog: ['[CELL] Object Detected at: 18.4 cm -> Actuating Diverter Arm to 90 deg.']
    },
    rubric: []
  }
];
