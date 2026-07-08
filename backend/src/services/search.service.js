const prisma = require('../config/prisma');

const globalSearch = async (query) => {
  if (!query || query.trim().length < 2) {
    return { patients: [], doctors: [] };
  }

  const searchFilter = {
    user: {
      OR: [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
      ],
    },
  };

  const [patients, doctors] = await Promise.all([
    prisma.patient.findMany({
      where: searchFilter,
      take: 10,
      include: { user: { select: { id: true, name: true, email: true } } },
    }),
    prisma.doctor.findMany({
      where: searchFilter,
      take: 10,
      include: { user: { select: { id: true, name: true, email: true } } },
    }),
  ]);

  return { patients, doctors };
};

module.exports = { globalSearch };
