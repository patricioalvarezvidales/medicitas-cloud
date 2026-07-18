import { z } from 'zod';
import { Counter } from 'prom-client';
import {
  createBaseApp,
  authRequired,
  requireRoles,
  validate,
  addErrorHandling,
  ApiError
} from './common.js';

const createSchema = z.object({
  patientId: z.string().uuid(),
  doctorId: z.string().uuid(),
  startsAt: z.string().datetime({ offset: true }),
  durationMinutes: z.number().int().min(15).max(180).default(30),
  reason: z.string().min(3).max(300),
  notes: z.string().max(1000).nullable().optional()
});

const updateSchema = z.object({
  patientId: z.string().uuid().optional(),
  doctorId: z.string().uuid().optional(),
  startsAt: z.string().datetime({ offset: true }).optional(),
  durationMinutes: z.number().int().min(15).max(180).optional(),
  reason: z.string().min(3).max(300).optional(),
  notes: z.string().max(1000).nullable().optional(),
  status: z.enum(['SCHEDULED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW']).optional()
});

const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function authHeader(req) {
  return { Authorization: req.get('authorization') };
}

async function fetchEntity(fetchImpl, url, req, label) {
  const response = await fetchImpl(url, { headers: authHeader(req) });
  if (response.status === 404) {
    throw new ApiError(400, `${label.toUpperCase()}_INVALID`, `${label} no existe.`);
  }
  if (!response.ok) {
    throw new ApiError(502, 'DEPENDENCY_ERROR', `No fue posible validar ${label}.`);
  }
  return (await response.json()).data;
}

function parseOffsetMinutes(offset) {
  const match = /^([+-])(\d{2}):(\d{2})$/.exec(offset);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3]);
  return match[1] === '-' ? -minutes : minutes;
}

function localDateParts(date, offset) {
  const shifted = new Date(date.getTime() + parseOffsetMinutes(offset) * 60_000);
  return {
    day: shifted.getUTCDay(),
    time: `${String(shifted.getUTCHours()).padStart(2, '0')}:${String(shifted.getUTCMinutes()).padStart(2, '0')}`
  };
}

function withinSchedule(doctor, start, end, offset) {
  const localStart = localDateParts(start, offset);
  const localEnd = localDateParts(end, offset);
  if (localStart.day !== localEnd.day) return false;
  const periods = doctor.schedule?.[days[localStart.day]] || [];
  return periods.some(period => localStart.time >= period.start && localEnd.time <= period.end);
}

function buildSlots(date, doctor, appointments, offset = '-06:00') {
  const dayIndex = new Date(`${date}T12:00:00Z`).getUTCDay();
  const periods = doctor.schedule?.[days[dayIndex]] || [];
  const slots = [];

  for (const period of periods) {
    const [startHour, startMinute] = period.start.split(':').map(Number);
    const [endHour, endMinute] = period.end.split(':').map(Number);
    let cursor = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;

    while (cursor + 30 <= end) {
      const hh = String(Math.floor(cursor / 60)).padStart(2, '0');
      const mm = String(cursor % 60).padStart(2, '0');
      const startsAt = new Date(`${date}T${hh}:${mm}:00${offset}`);
      const endsAt = new Date(startsAt.getTime() + 30 * 60_000);
      const busy = appointments.some(
        item => item.status !== 'CANCELLED' && new Date(item.startsAt) < endsAt && new Date(item.endsAt) > startsAt
      );
      slots.push({ startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString(), available: !busy });
      cursor += 30;
    }
  }
  return slots;
}

export function createApp(
  repository,
  {
    jwtSecret,
    fetchImpl = globalThis.fetch,
    patientUrl = process.env.PATIENT_SERVICE_URL || 'http://localhost:3002',
    doctorUrl = process.env.DOCTOR_SERVICE_URL || 'http://localhost:3003',
    timezoneOffset = process.env.TIMEZONE_OFFSET || '-06:00'
  } = {}
) {
  const secret = jwtSecret || process.env.JWT_SECRET || 'dev-secret-change-me';
  const app = createBaseApp({ serviceName: 'appointment-service', repository });
  const created = new Counter({
    name: 'medicitas_appointments_created_total',
    help: 'Citas creadas',
    registers: [app.locals.metricsRegistry]
  });
  const conflicts = new Counter({
    name: 'medicitas_appointment_conflicts_total',
    help: 'Conflictos de horario detectados',
    registers: [app.locals.metricsRegistry]
  });

  app.use('/api/appointments', authRequired(secret));

  app.get('/api/appointments', async (req, res, next) => {
    try {
      res.json({
        data: await repository.list({
          date: req.query.date,
          doctorId: req.query.doctorId,
          status: req.query.status
        })
      });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/appointments/availability', async (req, res, next) => {
    try {
      const query = z.object({
        doctorId: z.string().uuid(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
      }).parse(req.query);
      const doctor = await fetchEntity(fetchImpl, `${doctorUrl}/api/doctors/${query.doctorId}`, req, 'médico');
      const appointments = await repository.list({ date: query.date, doctorId: query.doctorId });
      res.json({ data: buildSlots(query.date, doctor, appointments, timezoneOffset) });
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/appointments/:id', async (req, res, next) => {
    try {
      const item = await repository.get(req.params.id);
      if (!item) throw new ApiError(404, 'APPOINTMENT_NOT_FOUND', 'Cita no encontrada.');
      res.json({ data: item });
    } catch (error) {
      next(error);
    }
  });

  app.post(
    '/api/appointments',
    requireRoles('ADMIN', 'RECEPTION'),
    validate(createSchema),
    async (req, res, next) => {
      try {
        await fetchEntity(fetchImpl, `${patientUrl}/api/patients/${req.body.patientId}`, req, 'paciente');
        const doctor = await fetchEntity(fetchImpl, `${doctorUrl}/api/doctors/${req.body.doctorId}`, req, 'médico');
        if (!doctor.active) throw new ApiError(409, 'DOCTOR_INACTIVE', 'El médico está inactivo.');

        const start = new Date(req.body.startsAt);
        const end = new Date(start.getTime() + req.body.durationMinutes * 60_000);
        if (!withinSchedule(doctor, start, end, timezoneOffset)) {
          throw new ApiError(409, 'OUTSIDE_SCHEDULE', 'El horario está fuera de la jornada del médico.');
        }
        if ((await repository.findConflicts(req.body.doctorId, start.toISOString(), end.toISOString())).length) {
          conflicts.inc();
          throw new ApiError(409, 'SCHEDULE_CONFLICT', 'El horario ya está ocupado.');
        }

        const item = await repository.create({
          patientId: req.body.patientId,
          doctorId: req.body.doctorId,
          startsAt: start.toISOString(),
          endsAt: end.toISOString(),
          status: 'SCHEDULED',
          reason: req.body.reason,
          notes: req.body.notes || null,
          createdBy: req.user.id
        });
        created.inc();
        res.status(201).json({ data: item });
      } catch (error) {
        next(error);
      }
    }
  );

  app.put(
    '/api/appointments/:id',
    requireRoles('ADMIN', 'RECEPTION', 'DOCTOR'),
    validate(updateSchema),
    async (req, res, next) => {
      try {
        const current = await repository.get(req.params.id);
        if (!current) throw new ApiError(404, 'APPOINTMENT_NOT_FOUND', 'Cita no encontrada.');
        if (req.user.role === 'DOCTOR' && req.user.doctorId !== current.doctorId) {
          throw new ApiError(403, 'FORBIDDEN', 'Solo puedes actualizar tus propias citas.');
        }

        const doctorId = req.body.doctorId || current.doctorId;
        const patientId = req.body.patientId || current.patientId;
        const start = req.body.startsAt ? new Date(req.body.startsAt) : new Date(current.startsAt);
        const duration = req.body.durationMinutes || Math.round((new Date(current.endsAt) - new Date(current.startsAt)) / 60_000);
        const end = new Date(start.getTime() + duration * 60_000);

        if (req.body.startsAt || req.body.doctorId) {
          await fetchEntity(fetchImpl, `${patientUrl}/api/patients/${patientId}`, req, 'paciente');
          const doctor = await fetchEntity(fetchImpl, `${doctorUrl}/api/doctors/${doctorId}`, req, 'médico');
          if (!withinSchedule(doctor, start, end, timezoneOffset)) {
            throw new ApiError(409, 'OUTSIDE_SCHEDULE', 'El horario está fuera de la jornada del médico.');
          }
          if ((await repository.findConflicts(doctorId, start.toISOString(), end.toISOString(), current.id)).length) {
            conflicts.inc();
            throw new ApiError(409, 'SCHEDULE_CONFLICT', 'El horario ya está ocupado.');
          }
        }

        const item = await repository.update(current.id, {
          patientId,
          doctorId,
          startsAt: start.toISOString(),
          endsAt: end.toISOString(),
          status: req.body.status ?? current.status,
          reason: req.body.reason ?? current.reason,
          notes: req.body.notes === undefined ? current.notes : req.body.notes
        });
        res.json({ data: item });
      } catch (error) {
        next(error);
      }
    }
  );

  addErrorHandling(app);
  return app;
}
