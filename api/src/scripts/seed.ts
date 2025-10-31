import { PrismaClient } from '@prisma/client';
import type { $Enums } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { CPFValidator } from '../utils/cpf.validator';

const prisma = new PrismaClient();

type SeedUser = {
  fullName: string;
  email: string;
  cpf: string;
  phone: string;
  birthDate: Date;
  login: string;
  password: string;
  profile: $Enums.UserProfile;
  status: $Enums.UserStatus;
  accountValidityDate: Date;
};

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Criar usuários de teste
  const users: SeedUser[] = [
    {
      fullName: 'Administrador do Sistema',
      email: 'admin@gpp.com',
      cpf: '11111111111',
      phone: '(11) 91111-1111',
      birthDate: new Date('1980-01-01'),
      login: 'admin',
      password: 'admin123',
      profile: 'ADMINISTRADOR' as $Enums.UserProfile,
      status: 'ATIVO' as $Enums.UserStatus,
      accountValidityDate: new Date('2025-12-31')
    },
    {
      fullName: 'Operador de Sistema',
      email: 'operador@gpp.com',
      cpf: '44444444444',
      phone: '(11) 94444-4444',
      birthDate: new Date('1992-04-25'),
      login: 'operador',
      password: 'operador123',
      profile: 'OPERADOR' as $Enums.UserProfile,
      status: 'ATIVO' as $Enums.UserStatus,
      accountValidityDate: new Date('2025-12-31')
    },
    {
      fullName: 'Usuário Inativo',
      email: 'inativo@gpp.com',
      cpf: '66666666666',
      phone: '(11) 96666-6666',
      birthDate: new Date('1995-06-10'),
      login: 'inativo',
      password: 'inativo123',
      profile: 'OPERADOR' as $Enums.UserProfile,
      status: 'INATIVO' as $Enums.UserStatus,
      accountValidityDate: new Date('2024-01-01') // Data vencida
    }
  ];

  // Criar usuários no banco
  for (const userData of users) {
    try {
      // Verificar se o usuário já existe
      const existingUser = await prisma.user.findUnique({
        where: { login: userData.login }
      });

      if (existingUser) {
        console.log(`⏭️ Usuário ${userData.login} já existe, pulando...`);
        continue;
      }

      // Hash da senha
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      // Criar usuário
      const user = await prisma.user.create({
        data: {
          fullName: userData.fullName,
          email: userData.email.toLowerCase(),
          cpf: CPFValidator.clean(userData.cpf),
          phone: userData.phone,
          birthDate: userData.birthDate,
          login: userData.login.toLowerCase(),
          passwordHash: hashedPassword,
          profile: userData.profile,
          status: userData.status,
          accountValidityDate: userData.accountValidityDate
        }
      });

      console.log(`✅ Usuário ${user.login} criado com sucesso`);
    } catch (error) {
      console.error(`❌ Erro ao criar usuário ${userData.login}:`, error);
    }
  }

  console.log('✅ Seed concluído com sucesso!');
  console.log('\n📋 Usuários criados:');
  console.log('👤 Admin - login: admin, senha: admin123');
  // Perfis antigos removidos: Gerente, Supervisor, Consulta. Perfis atuais: ADMINISTRADOR, OPERADOR

  console.log('👤 Operador - login: operador, senha: operador123');

  console.log('👤 Inativo - login: inativo, senha: inativo123');
  console.log('\n🔗 Endpoints disponíveis:');
  console.log('📊 Health Check: http://localhost:3333/health');
  console.log('🔐 Login: http://localhost:3333/api/auth/login');
  console.log('👥 Usuários: http://localhost:3333/api/users');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante o seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });