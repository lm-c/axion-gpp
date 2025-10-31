/**
 * Validação de CPF brasileiro
 * Implementa o algoritmo oficial de validação de dígitos verificadores
 */

export class CPFValidator {
  /**
   * Remove máscara e caracteres especiais do CPF
   */
  static clean(cpf: string | null | undefined): string {
    if (!cpf) return '';
    return cpf.replace(/\D/g, '');
  }

  /**
   * Aplica máscara de formatação no CPF
   */
  static format(cpf: string | null | undefined): string {
    const cleanCPF = this.clean(cpf);
    
    if (cleanCPF.length !== 11) {
      return cpf ?? '';
    }

    return cleanCPF.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }

  /**
   * Valida se o CPF é válido
   */
  static isValid(cpf: string | null | undefined): boolean {
    const cleanCPF = this.clean(cpf);

    // Verifica se tem 11 dígitos
    if (cleanCPF.length !== 11) {
      return false;
    }

    // Verifica se são todos dígitos iguais (CPF inválido)
    if (/^(\d)\1{10}$/.test(cleanCPF)) {
      return false;
    }

    // Valida primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
    }
    let remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) {
      remainder = 0;
    }
    if (remainder !== parseInt(cleanCPF.charAt(9))) {
      return false;
    }

    // Valida segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
    }
    remainder = (sum * 10) % 11;
    if (remainder === 10 || remainder === 11) {
      remainder = 0;
    }
    if (remainder !== parseInt(cleanCPF.charAt(10))) {
      return false;
    }

    return true;
  }

  /**
   * Gera um CPF válido (para testes)
   */
  static generate(): string {
    // Gera 9 dígitos aleatórios
    const digits: number[] = [];
    for (let i = 0; i < 9; i++) {
      digits.push(Math.floor(Math.random() * 10));
    }

    // Calcula primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      const d = digits[i] ?? 0;
      sum += d * (10 - i);
    }
    let firstVerifier = (sum * 10) % 11;
    if (firstVerifier === 10 || firstVerifier === 11) {
      firstVerifier = 0;
    }
    digits.push(firstVerifier);

    // Calcula segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      const d = digits[i] ?? 0;
      sum += d * (11 - i);
    }
    let secondVerifier = (sum * 10) % 11;
    if (secondVerifier === 10 || secondVerifier === 11) {
      secondVerifier = 0;
    }
    digits.push(secondVerifier);

    return digits.join('');
  }

  /**
   * Verifica se o CPF está em formato válido (com ou sem máscara)
   */
  static isFormatted(cpf: string): boolean {
    // Com máscara
    if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf)) {
      return this.isValid(cpf);
    }
    
    // Sem máscara
    if (/^\d{11}$/.test(cpf)) {
      return this.isValid(cpf);
    }

    return false;
  }
}