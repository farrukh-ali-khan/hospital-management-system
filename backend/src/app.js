require('dotenv').config();
const express = require('express');
const morgan = require('morgan');
const path = require('path');

const logger = require('./utils/logger');
const { helmetMiddleware, corsMiddleware, apiLimiter } = require('./middlewares/security');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');
const auditLogger = require('./middlewares/auditLogger');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const patientRoutes = require('./routes/patient.routes');
const doctorRoutes = require('./routes/doctor.routes');
const appointmentRoutes = require('./routes/appointment.routes');
const medicalRecordRoutes = require('./routes/medicalRecord.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const medicineRoutes = require('./routes/medicine.routes');
const roomRoutes = require('./routes/room.routes');
const notificationRoutes = require('./routes/notification.routes');
const uploadRoutes = require('./routes/upload.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const searchRoutes = require('./routes/search.routes');
const userRoutes = require('./routes/user.routes');

const app = express();
const PORT = process.env.PORT || 4000;

// ---------- Security Middlewares ----------
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use('/api', apiLimiter);

// ---------- Body Parsing ----------
app.use(express.json({ limit: '10kb' })); // limit body size (security)
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ---------- HTTP Request Logging (Morgan -> Winston) ----------
app.use(
  morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) },
  })
);

// ---------- Audit Logging (records who did what, on mutating requests) ----------
app.use(auditLogger);

// ---------- Static Files (uploaded prescriptions/reports/photos) ----------
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ---------- Routes ----------
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/medicines', medicineRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/users', userRoutes);

// ---------- 404 + Global Error Handler (must be last) ----------
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`HMS backend running on http://localhost:${PORT}`);
});

module.exports = app;
