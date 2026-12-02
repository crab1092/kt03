const { prisma } = require('../src/config');
(async () => {
  await prisma.user.upsert({
    where: { email: 'author@example.com' }, update: {}, create: { email: 'author@example.com', name: 'Автор' },
  });
})().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
