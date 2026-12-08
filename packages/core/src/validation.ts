export const roles = ['Founder', 'CEO', 'Student Founder', 'Entrepreneur', 'Freelancer', 'Manager', 'Product Manager', 'Developer', 'Designer', 'Marketing Lead', 'Sales Leader', 'Consultant', 'Creator', 'Investor', 'Other'] as const

export const COMMON_WEAK_PASSWORDS = ['password', 'password123', '12345678', 'qwerty', 'admin', 'admin123', 'welcome', 'iloveyou', 'abc123', 'letmein']

export function passwordRules(password: string, confirmation?: string) {
  return {
    hasMinLength: password.length >= 8 && password.length <= 64,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecialChar: /[!@#$%^&*()_+\-=\[\]{}|;:'",.<>?/\\~`]/.test(password),
    noSpaces: password.length > 0 && !password.startsWith(' ') && !password.endsWith(' '),
    isNotWeak: !COMMON_WEAK_PASSWORDS.includes(password.toLowerCase().trim()),
    passwordsMatch: confirmation === undefined || password === confirmation,
  }
}
