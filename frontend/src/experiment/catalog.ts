import { ExperimentMetadata } from '../types';

export const EXPERIMENTS_CATALOG: ExperimentMetadata[] = [
  {
    id: 'exp-01',
    number: 1,
    title: 'Digital I/O, PWM and Actuator Interfacing',
    unitCode: 'ICTE5005',
    difficulty: 'Beginner',
    estimatedMinutes: 30,
    status: 'published',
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
        name: 'Diffused LEDs (Red, Green, Blue, Yellow)',
        category: 'passive',
        description: 'Standard 5mm light emitting diodes.',
        operatingVoltage: '1.8V - 2.2V (Vf)',
        currentDraw: '15 - 20 mA max',
        pins: [
          { id: 'led-anode', name: 'Anode (+)', type: 'digital', description: 'Connects to MCU digital pin via series resistor' },
          { id: 'led-cathode', name: 'Cathode (-)', type: 'ground', description: 'Connects to common GND' }
        ]
      },
      {
        id: 'comp-resistor',
        name: '220Ω Current Limiting Resistors',
        category: 'passive',
        description: 'Metal film resistors for LED current limiting.',
        operatingVoltage: 'Up to 250V',
        currentDraw: 'Passive',
        pins: []
      },
      {
        id: 'comp-button',
        name: 'Tactile Push Buttons',
        category: 'passive',
        description: 'SPST momentary push switches with internal pull-up configuration.',
        operatingVoltage: '5V DC',
        currentDraw: 'Signal level',
        pins: []
      }
    ],
    steps: [
      {
        id: 'step-1-1',
        number: 1,
        title: 'Review Lecturer Reference Simulation',
        description: 'Inspect the master simulation project in Tab 1. Observe how the 4 push buttons trigger the corresponding LED outputs and audio tones.',
      },
      {
        id: 'step-1-2',
        number: 2,
        title: 'Create Your Independent Student Project',
        description: 'Click "Create Your Own Copy" in Tab 2. Open the project in Wokwi, click Duplicate in Wokwi, and paste your new project share URL.',
      },
      {
        id: 'step-1-3',
        number: 3,
        title: 'Modify PWM Duty Cycle & Debounce Logic',
        description: 'In your personal project, modify the firmware loop to introduce variable PWM fade on LED 4 and test your updated circuit.',
      },
      {
        id: 'step-1-4',
        number: 4,
        title: 'Submit Practical Evidence',
        description: 'Submit your personal Wokwi project URL and a short reflection explaining your resistor selection and debounce timing.',
      }
    ],
    referenceProject: {
      providerId: 'wokwi',
      publicUrl: 'https://wokwi.com/projects/328451800839488084',
      projectId: '328451800839488084',
      embedUrl: 'https://wokwi.com/projects/328451800839488084',
      title: 'Arduino Simon Says - Digital I/O & Push Button Array',
      author: 'Lecturer Reference (Curtin Engineering)',
      lastVerified: '2026-11-24',
      isEmbedVerified: true,
    },
    expectedOutput: {
      description: 'Pressing each tactile switch should cleanly assert the digital input LOW, activating the matching output pin with no switch chatter or false triggers.',
      sampleSerialLog: [
        '[00:00:01.000] ICTE5005 Exp 01: Digital I/O Reference Online.',
        '[00:00:02.150] Button 1 Pressed -> Pin 2 LOW -> LED 1 Active',
        '[00:00:03.420] Button 2 Pressed -> Pin 3 LOW -> LED 2 Active',
      ]
    },
    rubric: [
      { id: 'rub-1', description: 'Student project successfully created and linked via public Wokwi URL', maxPoints: 5, checkType: 'submission' },
      { id: 'rub-2', description: 'Correct series wiring of 220Ω current-limiting resistors for all LEDs', maxPoints: 5, checkType: 'wiring' },
      { id: 'rub-3', description: 'Firmware compiles with zero compiler warnings/errors', maxPoints: 5, checkType: 'firmware' },
      { id: 'rub-4', description: 'Practical evidence reflection answers submitted', maxPoints: 5, checkType: 'submission' }
    ],
    assessmentConfig: {
      isGraded: true,
      totalMarks: 20,
      submissionRequired: true,
    }
  },
  {
    id: 'exp-02',
    number: 2,
    title: 'Ultrasonic Distance Measurement & Obstacle Detection',
    unitCode: 'ICTE5005',
    difficulty: 'Intermediate',
    estimatedMinutes: 45,
    status: 'published',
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
      }
    ],
    steps: [
      {
        id: 'step-2-1',
        number: 1,
        title: 'Review Reference Simulation',
        description: 'Open the reference simulation in Tab 1. Run the simulation and click the HC-SR04 sensor to test the obstacle slider.',
      },
      {
        id: 'step-2-2',
        number: 2,
        title: 'Create Your Independent Student Project',
        description: 'Use the "Create Your Own Copy" workflow to duplicate the project into your own Wokwi account, and paste the URL in Tab 2.',
      },
      {
        id: 'step-2-3',
        number: 3,
        title: 'Implement Proximity Alarm Threshold',
        description: 'Update the sketch to trigger an LED or buzzer when obstacle distance is less than 20 cm.',
      },
      {
        id: 'step-2-4',
        number: 4,
        title: 'Submit Evidence',
        description: 'Submit your personal project URL and evidence to complete the practical task.',
      }
    ],
    referenceProject: {
      providerId: 'wokwi',
      publicUrl: 'https://wokwi.com/projects/385987811439126529',
      projectId: '385987811439126529',
      embedUrl: 'https://wokwi.com/projects/385987811439126529',
      title: 'HC-SR04 Ultrasonic Sensor & Display Telemetry',
      author: 'Lecturer Reference (Curtin Engineering)',
      lastVerified: '2026-11-24',
      isEmbedVerified: true,
    },
    expectedOutput: {
      description: 'The Serial Monitor displays continuous distance measurements in centimeters alongside raw microsecond echo durations.',
      sampleSerialLog: [
        '[00:00:01.100] ICTE5005 Exp 02: Ultrasonic Radar Initialized.',
        '[00:00:01.350] Target Distance: 42.5 cm | Echo: 2478 us',
        '[00:00:01.600] Target Distance: 42.5 cm | Echo: 2478 us',
      ]
    },
    rubric: [
      { id: 'rub-2-1', description: 'Valid student Wokwi project URL submitted', maxPoints: 5, checkType: 'submission' },
      { id: 'rub-2-2', description: 'Trigger pulse accurately generated with 10µs width', maxPoints: 5, checkType: 'firmware' },
      { id: 'rub-2-3', description: 'Echo pulse measured via pulseIn() and scaled using time-of-flight formula', maxPoints: 5, checkType: 'telemetry' },
      { id: 'rub-2-4', description: 'Proximity threshold alert configured (< 20cm)', maxPoints: 5, checkType: 'telemetry' }
    ],
    assessmentConfig: {
      isGraded: true,
      totalMarks: 20,
      submissionRequired: true,
    }
  }
];
