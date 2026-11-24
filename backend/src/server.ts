import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    institution: 'Curtin Singapore',
    unit: 'ICTE5005 – Industrial Automation and Robotics',
    timestamp: new Date().toISOString(),
  });
});

// Experiments metadata endpoint
app.get('/api/experiments', (req, res) => {
  res.json([
    {
      id: 'exp-01',
      number: 1,
      title: 'Digital I/O and PWM Control',
      difficulty: 'Beginner',
      estimatedMinutes: 30,
      components: ['Arduino UNO R3', 'LED (Red)', '220Ω Resistor', 'Tactile Push Button'],
    },
    {
      id: 'exp-02',
      number: 2,
      title: 'Ultrasonic Distance Measurement & Obstacle Detection',
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      components: ['Arduino UNO R3', 'HC-SR04 Ultrasonic Sensor', 'Breadboard', 'Jumper Wires'],
    },
    {
      id: 'exp-03',
      number: 3,
      title: 'Closed-Loop Servo Motor Position Control',
      difficulty: 'Intermediate',
      estimatedMinutes: 45,
      components: ['Arduino UNO R3', 'SG90 Micro Servo', 'Potentiometer', 'Breadboard'],
    },
    {
      id: 'exp-04',
      number: 4,
      title: 'Inertial Measurement & I2C Bus Communication',
      difficulty: 'Advanced',
      estimatedMinutes: 60,
      components: ['Arduino UNO R3', 'GY-521 MPU6050 6-DoF IMU', 'Breadboard'],
    },
    {
      id: 'exp-05',
      number: 5,
      title: 'Integrated Industrial Automation Cell',
      difficulty: 'Advanced',
      estimatedMinutes: 90,
      components: ['Arduino UNO R3', 'HC-SR04', 'SG90 Servo', 'MPU6050', 'Serial Telemetry'],
    },
  ]);
});

app.listen(PORT, () => {
  console.log(`Curtin Virtual Lab API server running on port ${PORT}`);
});
