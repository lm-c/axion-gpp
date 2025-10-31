import { PasswordStrength } from '../types/user.types';

/**
 * Validador de força de senha
 * Implementa critérios de segurança para senhas
 */
export class PasswordValidator {
  /**
   * Calcula a força da senha e retorna detalhes
   */
  static checkStrength(password: string): PasswordStrength {
    const requirements = {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSpecialChars: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    const metRequirements = Object.values(requirements).filter(Boolean).length;
    let score = 0;
    let level: PasswordStrength['level'] = 'weak';
    let message = '';

    // Calcular score baseado nos requisitos
    score = (metRequirements / 5) * 100;

    // Adicionar pontos extras por complexidade
    if (password.length >= 12) score += 10;
    if (password.length >= 16) score += 10;
    if (/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*])/.test(password)) score += 20;

    // Limitar score máximo
    score = Math.min(score, 100);

    // Determinar nível e mensagem
    if (score < 40) {
      level = 'weak';
      message = 'Senha fraca - Adicione mais caracteres e tipos diferentes';
    } else if (score < 60) {
      level = 'medium';
      message = 'Senha média - Considere adicionar mais caracteres especiais';
    } else if (score < 80) {
      level = 'strong';
      message = 'Senha forte - Boa segurança!';
    } else {
      level = 'very-strong';
      message = 'Senha muito forte - Excelente segurança!';
    }

    return {
      score: Math.round(score),
      level,
      message,
      requirements
    };
  }

  /**
   * Valida se a senha atende aos requisitos mínimos
   */
  static isValid(password: string): boolean {
    const hasMinLength = password.length >= 6;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /\d/.test(password);
    return hasMinLength && hasLetter && hasNumber;
  }

  /**
   * Valida se a senha atende aos requisitos básicos
   */
  static meetsBasicRequirements(password: string): boolean {
    const requirements = {
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumbers: /\d/.test(password),
      hasSpecialChars: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    return Object.values(requirements).every(Boolean);
  }

  /**
   * Verifica se duas senhas são iguais
   */
  static confirmPassword(password: string, confirmPassword: string): boolean {
    return password === confirmPassword;
  }

  /**
   * Gera uma senha forte aleatória
   */
  static generateStrongPassword(length: number = 12): string {
    const upperCase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerCase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const allChars = upperCase + lowerCase + numbers + specialChars;
    let password = '';

    // Garantir pelo menos um caractere de cada tipo
    password += upperCase[Math.floor(Math.random() * upperCase.length)];
    password += lowerCase[Math.floor(Math.random() * lowerCase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += specialChars[Math.floor(Math.random() * specialChars.length)];

    // Preencher o resto
    for (let i = 4; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Embaralhar a senha
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  /**
   * Sugere melhorias para a senha
   */
  static suggestImprovements(password: string): string[] {
    const suggestions: string[] = [];

    if (password.length < 8) {
      suggestions.push('Aumente o tamanho da senha para pelo menos 8 caracteres');
    }

    if (password.length < 12) {
      suggestions.push('Considere usar 12 ou mais caracteres para maior segurança');
    }

    if (!/[A-Z]/.test(password)) {
      suggestions.push('Adicione letras maiúsculas');
    }

    if (!/[a-z]/.test(password)) {
      suggestions.push('Adicione letras minúsculas');
    }

    if (!/\d/.test(password)) {
      suggestions.push('Inclua números');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      suggestions.push('Use caracteres especiais como !@#$%');
    }

    if (/(.)\1{2,}/.test(password)) {
      suggestions.push('Evite repetir caracteres muitas vezes');
    }

    if (/^(password|123456|qwerty|abc123)/i.test(password)) {
      suggestions.push('Evite senhas comuns ou fáceis de adivinhar');
    }

    return suggestions;
  }

  /**
   * Validação personalizada para senhas comuns
   */
  static isCommonPassword(password: string): boolean {
    const commonPasswords = [
      'password', '123456', '12345678', 'qwerty', 'abc123',
      'password123', 'admin123', '123123', 'welcome', 'monkey',
      '1234567890', 'letmein', 'dragon', '111111', 'master'
    ];

    return commonPasswords.includes(password.toLowerCase());
  }
}