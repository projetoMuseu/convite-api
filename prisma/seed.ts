import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Hash de senha padrão
  const defaultPassword = await bcrypt.hash('Admin123', 10);

  // Criar usuário de teste (com senha)
  const user = await prisma.user.upsert({
    where: { email: 'admin@teste.com' },
    update: {},
    create: {
      email: 'admin@teste.com',
      name: 'Admin Teste',
      password: defaultPassword,
      isEmailVerified: true, // Já verificado para facilitar testes
    },
  });

  console.log('✅ Usuário criado:', user.email);
  console.log('   Senha: Admin123');

  // Criar evento de teste
  const event = await prisma.event.upsert({
    where: { slug: 'aniversario-levi' },
    update: {},
    create: {
      name: 'Aniversário do Levi',
      description: 'Festa de aniversário de 5 anos',
      date: new Date('2025-12-15T18:00:00'),
      time: '18:00',
      location: 'Salão de Festas XYZ',
      slug: 'aniversario-levi',
      userId: user.id,
      status: 'ACTIVE',
      confirmationDeadline: new Date('2025-12-10T23:59:59'),
    },
  });

  console.log('✅ Evento criado:', event.name);

  // Criar convidados de teste
  const guests = [
    { name: 'João Silva', email: 'joao@teste.com', phone: '11999999999', code: 'XLR8' },
    { name: 'Maria Santos', email: 'maria@teste.com', phone: '11988888888', code: 'AB12' },
    { name: 'Pedro Costa', email: null, phone: '11977777777', code: 'CD34' },
    { name: 'Ana Paula', email: 'ana@teste.com', phone: null, code: 'EF56' },
  ];

  for (const guest of guests) {
    await prisma.guest.upsert({
      where: { code: guest.code },
      update: {},
      create: {
        ...guest,
        eventId: event.id,
        status: 'PENDING',
      },
    });
  }

  console.log('✅ Convidados criados:', guests.length);
  console.log('🎉 Seed concluído!');
  console.log('\n📋 Credenciais de teste:');
  console.log('   E-mail: admin@teste.com');
  console.log('   Senha: Admin123');
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });