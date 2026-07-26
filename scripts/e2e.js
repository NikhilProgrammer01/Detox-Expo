const { spawn } = require('child_process');
const net = require('net');

function waitForPort(port, retries = 30, delay = 2000) {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    function check() {
      const socket = new net.Socket();
      socket.setTimeout(1000);

      socket.on('connect', () => {
        socket.destroy();
        resolve();
      });

      socket.on('error', () => {
        socket.destroy();
        if (attempts < retries) {
          attempts++;
          console.log(`Waiting for Metro on :${port}... (${attempts}/${retries})`);
          setTimeout(check, delay);
        } else {
          reject(new Error(`Metro not ready after ${retries} attempts`));
        }
      });

      socket.on('timeout', () => {
        socket.destroy();
        if (attempts < retries) {
          attempts++;
          setTimeout(check, delay);
        } else {
          reject(new Error('Timed out waiting for Metro'));
        }
      });

      socket.connect(port, 'localhost');
    }

    check();
  });
}

console.log('Starting Metro bundler...');
const metro = spawn('npx', ['expo', 'start'], { stdio: 'inherit', shell: true });

metro.on('error', (err) => {
  console.error('Failed to start Metro:', err.message);
  process.exit(1);
});

waitForPort(8081)
  .then(() => {
    console.log('\nMetro is ready! Starting Detox tests...\n');

    const detox = spawn('npm', ['run', 'e2e:test'], { stdio: 'inherit', shell: true });

    detox.on('close', (code) => {
      console.log(`\nTests finished with exit code ${code}`);
      metro.kill();
      process.exit(code);
    });
  })
  .catch((err) => {
    console.error(err.message);
    metro.kill();
    process.exit(1);
  });

process.on('SIGINT', () => {
  metro.kill();
  process.exit(0);
});
