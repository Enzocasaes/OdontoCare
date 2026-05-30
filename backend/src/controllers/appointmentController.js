import { asyncHandler } from '../utils/asyncHandler.js';

export class AppointmentController {
  constructor({ appointmentService }) {
    this.appointmentService = appointmentService;
  }

  create = asyncHandler(async (req, res) => {
    const appointment = await this.appointmentService.createAppointment(req.body, req.user?.clinicId, req.user?.id);
    res.status(201).json(appointment);
  });

  updateStatus = asyncHandler(async (req, res) => {
    const appointment = await this.appointmentService.updateStatus(req.params.id, req.body.status, req.user?.clinicId, req.user?.id);
    res.json(appointment);
  });

  delete = asyncHandler(async (req, res) => {
    console.log('Received delete appointment', req.params.id, 'user', req.user?.id);
    await this.appointmentService.deleteAppointment(req.params.id, req.user?.clinicId, req.user?.id);
    console.log('Appointment deleted:', req.params.id);
    res.status(204).send();
  });

  listByPeriod = asyncHandler(async (req, res) => {
    const appointments = await this.appointmentService.listByPeriod(req.query.startAt, req.query.endAt, req.user?.clinicId);
    res.json(appointments);
  });

  listToday = asyncHandler(async (req, res) => {
    const appointments = await this.appointmentService.listToday(req.user?.clinicId);
    res.json(appointments);
  });

  getById = asyncHandler(async (req, res) => {
    const appointment = await this.appointmentService.getById(req.params.id, req.user?.clinicId);
    res.json(appointment);
  });
}
