const prisma = require('../config/prisma');

const getDashboardStats = async () => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const [
    totalPatients,
    totalDoctors,
    appointmentsToday,
    pendingAppointments,
    revenueThisMonthAgg,
    lowStockMedicines,
    occupiedRooms,
    totalRooms,
  ] = await Promise.all([
    prisma.patient.count(),
    prisma.doctor.count(),
    prisma.appointment.count({ where: { date: { gte: startOfToday, lte: endOfToday } } }),
    prisma.appointment.count({ where: { status: 'PENDING' } }),
    prisma.invoice.aggregate({
      where: { paymentStatus: 'PAID', createdAt: { gte: startOfMonth } },
      _sum: { totalAmount: true },
    }),
    prisma.medicine.count({ where: { stockQty: { lte: 10 } } }),
    prisma.room.count({ where: { status: 'OCCUPIED' } }),
    prisma.room.count(),
  ]);

  return {
    totalPatients,
    totalDoctors,
    appointmentsToday,
    pendingAppointments,
    revenueThisMonth: revenueThisMonthAgg._sum.totalAmount || 0,
    lowStockMedicines,
    roomOccupancy: { occupied: occupiedRooms, total: totalRooms },
  };
};

module.exports = { getDashboardStats };
