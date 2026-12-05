/**
 * Email validation rules for Vishnu Educational Society portal
 * Student: Must match <reg_number>@vishnu.edu.in (e.g., 21b91a0501@vishnu.edu.in)
 * Faculty: Must match <name>@vishnu.edu.in (alphabetic/dots only, e.g., kiran.kumar@vishnu.edu.in)
 */

// Student email regex: Starts with year digits (e.g., 21, 22) + alphanumeric registration string
const STUDENT_EMAIL_REGEX = /^[0-9]{2}[a-zA-Z0-9]+@vishnu\.edu\.in$/i;

// Faculty email regex: Alphabetic and dots only in local part
const FACULTY_EMAIL_REGEX = /^[a-zA-Z]+(?:\.[a-zA-Z]+)*@vishnu\.edu\.in$/i;

/**
 * Validate email against the expected role
 * @param {string} email
 * @param {string} role ('student' | 'faculty')
 * @returns {{ isValid: boolean, error?: string, detectedRole?: 'student' | 'faculty' }}
 */
function validateRoleEmail(email, role) {
  if (!email || typeof email !== 'string') {
    return { isValid: false, error: 'Email is required' };
  }

  const cleanEmail = email.trim().toLowerCase();

  if (!cleanEmail.endsWith('@vishnu.edu.in')) {
    return {
      isValid: false,
      error: 'Invalid institutional domain: Email must end with @vishnu.edu.in',
    };
  }

  if (role === 'student') {
    if (!STUDENT_EMAIL_REGEX.test(cleanEmail)) {
      return {
        isValid: false,
        error:
          'Invalid Student Email format: Must match <reg_number>@vishnu.edu.in (e.g., 21b91a0501@vishnu.edu.in)',
      };
    }
    return { isValid: true, detectedRole: 'student' };
  }

  if (role === 'faculty') {
    if (!FACULTY_EMAIL_REGEX.test(cleanEmail)) {
      return {
        isValid: false,
        error:
          'Invalid Faculty Email format: Must match <name>@vishnu.edu.in (alphabetic/dots only, e.g., kiran.kumar@vishnu.edu.in)',
      };
    }
    return { isValid: true, detectedRole: 'faculty' };
  }

  return { isValid: false, error: 'Invalid role specified' };
}

/**
 * Express middleware to validate email and role in registration/login
 */
function validateEmailMiddleware(req, res, next) {
  const { email, role } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }

  // If role is explicitly provided, validate against that role
  if (role) {
    const result = validateRoleEmail(email, role);
    if (!result.isValid) {
      return res.status(400).json({ error: result.error });
    }
  } else {
    // If logging in without explicit role parameter, detect from email format
    const cleanEmail = email.trim().toLowerCase();
    const isStudent = STUDENT_EMAIL_REGEX.test(cleanEmail);
    const isFaculty = FACULTY_EMAIL_REGEX.test(cleanEmail);

    if (!isStudent && !isFaculty) {
      return res.status(400).json({
        error:
          'Invalid institutional email format. Must be <reg_number>@vishnu.edu.in for students or <name>@vishnu.edu.in for faculty.',
      });
    }
  }

  next();
}

module.exports = {
  STUDENT_EMAIL_REGEX,
  FACULTY_EMAIL_REGEX,
  validateRoleEmail,
  validateEmailMiddleware,
};
