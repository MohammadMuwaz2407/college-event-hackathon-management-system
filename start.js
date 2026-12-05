const { spawn } = require('child_process');
const path = require('path');

console.log('=======================================================');
console.log('🚀 Starting College Portal (Backend + Frontend)...');
console.log('=======================================================');

const isWindows = process.platform === 'win32';
const npmCmd = isWindows ? 'npm.cmd' : 'npm';
const nodeCmd = 'node';

// 1. Spawn Backend Process
const backendPath = path.join(__dirname, 'backend');
const backend = spawn(nodeCmd, ['server.js'], {
  cwd: backendPath,
  shell: true,
  stdio: 'inherit',
});

// 2. Spawn Frontend Process
const frontendPath = path.join(__dirname, 'frontend');
const frontend = spawn(npmCmd, ['run', 'dev'], {
  cwd: frontendPath,
  shell: true,
  stdio: 'inherit',
});

// Handle termination signals
function cleanExit() {
  console.log('\nShutting down server processes...');
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', cleanExit);
process.on('SIGTERM', cleanExit);
