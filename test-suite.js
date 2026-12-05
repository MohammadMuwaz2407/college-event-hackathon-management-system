const http = require('http');

async function runTest() {
  console.log('🧪 Starting Full-Stack College Portal Verification Test Suite...\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // Helper function for HTTP requests with cookie retention
  function request(path, options = {}, cookie = '') {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(path, 'http://localhost:5000');
      const reqOptions = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(cookie ? { Cookie: cookie } : {}),
          ...(options.headers || {}),
        },
      };

      const req = http.request(reqOptions, (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let json = {};
          try {
            json = JSON.parse(data);
          } catch (e) {
            json = data;
          }
          const setCookie = res.headers['set-cookie'];
          const newCookie = setCookie ? setCookie[0].split(';')[0] : cookie;
          resolve({ status: res.statusCode, data: json, cookie: newCookie, headers: res.headers });
        });
      });

      req.on('error', reject);
      if (options.body) {
        req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
      }
      req.end();
    });
  }

  // 1. Health check
  console.log('1. Testing Health Check Endpoint:');
  const healthRes = await request('/api/health');
  assert(healthRes.status === 200 && healthRes.data.status === 'online', 'Server is online');

  // 2. Email validation tests
  console.log('\n2. Testing Strict Email Regex Formatting:');
  const invalidDomainRes = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'user@gmail.com', password: 'password123' },
  });
  assert(invalidDomainRes.status === 400, 'Rejects non-@vishnu.edu.in domain');

  const invalidFormatRes = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'invalid_user#123@vishnu.edu.in', password: 'password123' },
  });
  assert(invalidFormatRes.status === 400, 'Rejects invalid format before @vishnu.edu.in');

  // 3. Student Login & Protected Endpoints Guard
  console.log('\n3. Testing Student Session Login & isFaculty Guard:');
  const studentLoginRes = await request('/api/auth/login', {
    method: 'POST',
    body: { email: '21b91a0501@vishnu.edu.in', password: 'password123' },
  });
  assert(
    studentLoginRes.status === 200 && studentLoginRes.data.user.role === 'student',
    'Student login successful with session cookie'
  );
  const studentCookie = studentLoginRes.cookie;

  // Student trying to create an event (Must be forbidden by isFaculty)
  const studentCreateEventRes = await request(
    '/api/events',
    {
      method: 'POST',
      body: {
        title: 'Hacked Event',
        type: 'course',
        day: 'Tuesday',
        startTime: '10:00',
        endTime: '12:00',
        venue: 'Room 101',
      },
    },
    studentCookie
  );
  assert(
    studentCreateEventRes.status === 403,
    'isFaculty middleware guards modifying endpoints (Student received HTTP 403 Forbidden)'
  );

  // 4. Faculty Login
  console.log('\n4. Testing Faculty Session Login:');
  const facultyLoginRes = await request('/api/auth/login', {
    method: 'POST',
    body: { email: 'kiran.kumar@vishnu.edu.in', password: 'password123' },
  });
  assert(
    facultyLoginRes.status === 200 && facultyLoginRes.data.user.role === 'faculty',
    'Faculty login successful with role: faculty'
  );
  const facultyCookie = facultyLoginRes.cookie;

  // 5. Schedule Collision & Clash Prevention Engine
  console.log('\n5. Testing Schedule Collision & Clash Prevention Engine:');
  // Fetch existing events and students
  const eventsRes = await request('/api/events');
  const studentsRes = await request('/api/auth/students', {}, facultyCookie);

  const event1 = eventsRes.data.find((e) => e.title.includes('Hackathon 2026')); // 09:00 - 13:00
  const event2 = eventsRes.data.find((e) => e.title.includes('Data Structures')); // 10:00 - 12:00 (Clashes!)
  const eventFriday = eventsRes.data.find((e) => e.title.includes('Cybersecurity')); // Different date (No clash)
  const student1 = studentsRes.data.find((s) => s.email === '21b91a0501@vishnu.edu.in');

  console.log(`   Event 1: ${event1?.title} (${event1?.day} ${event1?.startTime} - ${event1?.endTime})`);
  console.log(`   Event 2: ${event2?.title} (${event2?.day} ${event2?.startTime} - ${event2?.endTime})`);
  console.log(`   Student: ${student1?.name} (${student1?.email})`);

  // Student 1 is already enrolled in Event 1 (seeded).
  // Now attempt to allot Student 1 into Event 2 (Time overlap: 10:00-12:00 overlaps 09:00-13:00 on Monday)
  const collisionAttemptRes = await request(
    '/api/enrollments/allot',
    {
      method: 'POST',
      body: {
        studentId: student1._id,
        eventId: event2._id,
      },
    },
    facultyCookie
  );

  assert(
    collisionAttemptRes.status === 400,
    `Collision prevented: HTTP status is 400 (Received ${collisionAttemptRes.status})`
  );
  assert(
    collisionAttemptRes.data.error ===
      'Schedule conflict: Student already has a session allotted during this time slot.',
    `Exact error message returned: "${collisionAttemptRes.data.error}"`
  );

  // Test Real-Time Conflict Preview Endpoint
  const previewRes = await request(
    `/api/enrollments/check-conflict?studentId=${student1._id}&eventId=${event2._id}`,
    {},
    facultyCookie
  );
  assert(
    previewRes.status === 200 && previewRes.data.hasConflict === true,
    'Real-time conflict preview correctly reports hasConflict: true'
  );

  // 6. Test Non-Colliding Allotment
  console.log('\n6. Testing Non-Colliding Allotment:');
  const validAllotRes = await request(
    '/api/enrollments/allot',
    {
      method: 'POST',
      body: {
        studentId: student1._id,
        eventId: eventFriday._id,
      },
    },
    facultyCookie
  );
  assert(
    validAllotRes.status === 201,
    `Clash-free allotment allowed: HTTP status 201 Created (Friday session)`
  );
  const newEnrollmentId = validAllotRes.data.enrollment?._id;

  // 7. Student Schedule Retrieval
  console.log('\n7. Testing Student Schedule Retrieval:');
  const scheduleRes = await request('/api/enrollments/my-schedule', {}, studentCookie);
  assert(
    scheduleRes.status === 200 && Array.isArray(scheduleRes.data) && scheduleRes.data.length >= 2,
    `Student successfully retrieved personalized schedule (${scheduleRes.data.length} registered sessions)`
  );

  // 8. Faculty Roster Removal
  console.log('\n8. Testing Faculty Participant Roster Removal:');
  if (newEnrollmentId) {
    const removeRes = await request(`/api/enrollments/${newEnrollmentId}`, { method: 'DELETE' }, facultyCookie);
    assert(removeRes.status === 200, 'Faculty successfully removed student participant from event');
  }

  console.log('\n=======================================================');
  console.log(`🏁 Test Summary: ${passed} PASSED, ${failed} FAILED`);
  console.log('=======================================================\n');
}

runTest().catch((err) => console.error('Test Suite Exception:', err));
