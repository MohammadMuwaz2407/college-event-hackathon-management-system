const http = require('http');

function postJSON(path, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    const req = http.request(
      {
        hostname: 'localhost',
        port: 5000,
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          let json = {};
          try {
            json = JSON.parse(body);
          } catch (e) {
            json = { raw: body };
          }
          resolve({ status: res.statusCode, data: json });
        });
      }
    );
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

async function testCapacityLimits() {
  console.log('🧪 Testing Role-Based Registration Capacity Limits...\n');

  // 1. Test registering faculty accounts up to limit (Max 8)
  console.log('1. Testing Faculty Registration Limit (Max 8):');
  // Faculty names must be alphabetic/dots only:
  const names = ['three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

  for (let i = 0; i < 6; i++) {
    const email = `faculty.${names[i]}@vishnu.edu.in`;
    const res = await postJSON('/api/register', {
      name: `Faculty ${names[i]}`,
      email,
      password: 'password123',
      role: 'faculty',
    });
    console.log(`   Registered faculty #${i + 3} (${email}): status ${res.status}`);
  }

  // Now attempt to register 9th faculty member
  console.log('   Attempting to register 9th faculty member (exceeding limit of 8)...');
  const resFaculty9 = await postJSON('/api/register', {
    name: 'Faculty Nine',
    email: 'faculty.nine@vishnu.edu.in',
    password: 'password123',
    role: 'faculty',
  });

  console.log(`   9th Faculty registration response: status ${resFaculty9.status}`);
  console.log('   Response data:', JSON.stringify(resFaculty9.data));

  if (
    resFaculty9.status === 400 &&
    resFaculty9.data.error ===
      'Registration full: Maximum limit of 8 faculty/admin accounts has been reached.'
  ) {
    console.log('   ✅ PASS: Faculty capacity limit (Max 8) strictly enforced with exact message!\n');
  } else {
    console.error('   ❌ FAIL: Faculty limit did not return expected status or message.\n');
  }

  // 2. Test Student Registration Limit (Max 70)
  console.log('2. Testing Student Registration Limit (Max 70):');
  console.log('   Registering students up to 70...');

  // Currently 4 seeded students (index 1 to 4). Register 5 to 70:
  for (let i = 5; i <= 70; i++) {
    const regNum = String(i).padStart(4, '0');
    const email = `24b91a${regNum}@vishnu.edu.in`;
    await postJSON('/api/register', {
      name: `Student ${i}`,
      email,
      password: 'password123',
      role: 'student',
    });
  }

  // Now attempt to register 71st student
  console.log('   Attempting to register 71st student (exceeding limit of 70)...');
  const resStudent71 = await postJSON('/api/register', {
    name: 'Student 71',
    email: '24b91a0071@vishnu.edu.in',
    password: 'password123',
    role: 'student',
  });

  console.log(`   71st Student registration response: status ${resStudent71.status}`);
  console.log('   Response data:', JSON.stringify(resStudent71.data));

  if (
    resStudent71.status === 400 &&
    resStudent71.data.error ===
      'Registration full: Maximum limit of 70 student accounts has been reached.'
  ) {
    console.log('   ✅ PASS: Student capacity limit (Max 70) strictly enforced with exact message!\n');
  } else {
    console.error('   ❌ FAIL: Student limit did not return expected status or message.\n');
  }
}

testCapacityLimits().catch(console.error);
