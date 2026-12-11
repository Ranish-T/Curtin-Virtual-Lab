import { spawn } from 'node:child_process';
import net from 'node:net';
import process from 'node:process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const isWindows = process.platform === 'win32';
const children = new Set();
let stopping = false;

function configuredPort(value, fallback) {
  const port = Number(value);
  return Number.isInteger(port) && port >= 1 && port <= 65535 ? port : fallback;
}

function isPortAvailable(port) {
  return new Promise((resolve, reject) => {
    const tester = net.createServer();

    tester.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        resolve(false);
      } else {
        reject(error);
      }
    });

    tester.listen(port, () => {
      tester.close((error) => {
        if (error) reject(error);
        else resolve(true);
      });
    });
  });
}

async function findAvailablePort(preferredPort, excludedPorts = new Set()) {
  const lastPort = Math.min(preferredPort + 99, 65535);

  for (let port = preferredPort; port <= lastPort; port += 1) {
    if (!excludedPorts.has(port) && (await isPortAvailable(port))) {
      return port;
    }
  }

  throw new Error(`No available port found between ${preferredPort} and ${lastPort}.`);
}

function signalService(child, signal) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;

  try {
    if (isWindows) {
      if (signal === 'SIGTERM') {
        const taskkill = spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'], {
          stdio: 'ignore',
        });
        taskkill.on('error', () => child.kill());
      } else {
        child.kill(signal);
      }
    } else {
      // Each service is spawned in its own process group so npm, shells,
      // Vite, tsx, and their children all receive the shutdown signal.
      process.kill(-child.pid, signal);
    }
  } catch (error) {
    if (error.code !== 'ESRCH') {
      console.error(`[dev] Unable to stop service process ${child.pid}: ${error.message}`);
    }
  }
}

function shutdown(code = 0) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;

  for (const child of children) {
    signalService(child, 'SIGTERM');
  }

  const forceExitTimer = setTimeout(() => {
    for (const child of children) {
      signalService(child, 'SIGKILL');
    }
  }, 5000);
  forceExitTimer.unref();
}

function startService(name, args, env) {
  const child = spawn(npm, args, {
    stdio: 'inherit',
    env,
    detached: !isWindows,
  });
  children.add(child);

  child.on('error', (error) => {
    console.error(`[${name}] failed to start: ${error.message}`);
    shutdown(1);
  });

  child.on('exit', (code, signal) => {
    children.delete(child);

    if (!stopping) {
      console.error(`[${name}] exited${signal ? ` after ${signal}` : ` with code ${code}`}`);
      shutdown(code || 1);
    }
  });
}

async function main() {
  const preferredApiPort = configuredPort(process.env.PORT, 3001);
  const preferredFrontendPort = configuredPort(process.env.DEV_SERVER_PORT, 5173);
  const apiPort = await findAvailablePort(preferredApiPort);
  const frontendPort = await findAvailablePort(
    preferredFrontendPort,
    new Set([apiPort])
  );

  if (stopping) return;

  if (apiPort !== preferredApiPort) {
    console.warn(`[dev] API port ${preferredApiPort} is busy; using ${apiPort} instead.`);
  }
  if (frontendPort !== preferredFrontendPort) {
    console.warn(
      `[dev] Frontend port ${preferredFrontendPort} is busy; using ${frontendPort} instead.`
    );
  }

  const env = {
    ...process.env,
    PORT: String(apiPort),
    API_PROXY_TARGET: `http://127.0.0.1:${apiPort}`,
    DEV_SERVER_PORT: String(frontendPort),
  };

  console.log(`[dev] API:      http://localhost:${apiPort}`);
  console.log(`[dev] Frontend: http://localhost:${frontendPort}`);

  startService('backend', ['run', 'dev:backend'], env);
  startService('frontend', ['run', 'dev:frontend'], env);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));

main().catch((error) => {
  console.error(`[dev] ${error.message}`);
  shutdown(1);
});
