import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import { ServiceRequest } from '../models/schemas.js';
import { triggerNotification } from '../utils/notify.js';

export async function listServiceRequests(req, res) {
  let list = [...db.serviceRequests];
  try {
    if (getIsMongoConnected()) {
      const mongoList = await ServiceRequest.find().sort({ createdAt: -1 });
      if (mongoList.length > 0) list = mongoList;
    }
  } catch {}

  const techUsername = req.query.technicianUsername ? String(req.query.technicianUsername).toLowerCase() : '';
  const techId = req.query.technicianId ? String(req.query.technicianId) : '';
  if (techUsername || techId) {
    list = list.filter(
      s =>
        (techUsername && String(s.technicianUsername || '').toLowerCase() === techUsername) ||
        (techId && s.technicianId === techId)
    );
  }
  res.json(list);
}

export async function createServiceRequest(req, res) {
  const srvId = 'SRV-' + Math.floor(5000 + Math.random() * 4000);
  const newSrv = {
    id: srvId,
    ...req.body,
    status: 'Submitted',
    technicianId: '',
    technicianUsername: '',
    technicianAssigned: '',
    technicianNotes: '',
    pickupDate: '',
    pickupTime: '',
    scheduleSentToCustomer: false,
    createdAt: new Date().toISOString()
  };

  try {
    if (getIsMongoConnected()) await ServiceRequest.create(newSrv);
  } catch {}
  db.serviceRequests.unshift(newSrv);
  saveDb();

  triggerNotification({
    title: `New Service Request (#${srvId})`,
    message: `Submitted by ${newSrv.customerName} (${newSrv.serviceCategory}).`,
    targetRole: 'admin',
    refId: srvId
  });
  res.status(201).json(newSrv);
}

export async function updateServiceRequest(req, res) {
  const sid = String(req.params.id || '');
  const reqObj = db.serviceRequests.find(s => s.id === sid);
  if (!reqObj) return res.status(404).json({ error: 'Service request not found' });

  const authUser = req.authUser;
  if (authUser?.role === 'technician') {
    const isOwner =
      (authUser.uid && authUser.uid === reqObj.technicianId) ||
      (authUser.username && authUser.username.toLowerCase() === String(reqObj.technicianUsername || '').toLowerCase());
    if (!isOwner) {
      return res.status(403).json({ error: 'Forbidden: job not assigned to you' });
    }
  }

  const prevTechnician = reqObj.technicianUsername || reqObj.technicianAssigned;
  const prevStatus = reqObj.status;
  const actorRole = authUser?.role || req.body.updatedByRole || '';

  const payload =
    authUser?.role === 'technician'
      ? {
          ...(req.body.status !== undefined ? { status: String(req.body.status) } : {}),
          ...(req.body.technicianNotes !== undefined ? { technicianNotes: String(req.body.technicianNotes) } : {})
        }
      : { ...req.body };
  delete payload.updatedByRole;
  delete payload.sendScheduleToCustomer;

  Object.assign(reqObj, payload);

  if (authUser?.role !== 'technician' && req.body.sendScheduleToCustomer) {
    reqObj.scheduleSentToCustomer = true;
  }

  saveDb();

  try {
    if (getIsMongoConnected()) await ServiceRequest.findOneAndUpdate({ id: sid }, reqObj);
  } catch {}

  // 1. Admin assigned this request to a specific technician -> Notify that technician with sound
  const newTechnician = reqObj.technicianUsername || reqObj.technicianAssigned;
  if (newTechnician && newTechnician !== prevTechnician) {
    triggerNotification({
      title: `Job Assigned (#${reqObj.id})`,
      message: `${reqObj.serviceCategory} for ${reqObj.customerName} (${reqObj.location}). Assigned to you.`,
      targetRole: 'technician',
      targetUserId: reqObj.technicianId || '',
      targetUsername: reqObj.technicianUsername || '',
      refId: reqObj.id
    });
  }

  // 2. Technician updated job status (Work in Progress / Completed) -> Notify Admin with sound
  if (actorRole === 'technician' && reqObj.status !== prevStatus) {
    triggerNotification({
      title: `Technician Update (#${reqObj.id})`,
      message: `${reqObj.technicianAssigned || 'Technician'} updated ${reqObj.serviceCategory} to "${reqObj.status}".`,
      targetRole: 'admin',
      refId: reqObj.id
    });
  }

  // 3. Admin sent scheduled pickup / visit date & time to customer -> Notify Customer
  if (req.body.sendScheduleToCustomer && reqObj.pickupDate) {
    reqObj.scheduleSentToCustomer = true;
    saveDb();
    triggerNotification({
      title: `Visit / Pickup Scheduled (#${reqObj.id})`,
      message: `Your service "${reqObj.serviceCategory}" is scheduled on ${reqObj.pickupDate}${reqObj.pickupTime ? ` at ${reqObj.pickupTime}` : ''}.${reqObj.adminRemarks ? ` Note: ${reqObj.adminRemarks}` : ''}`,
      targetRole: 'customer',
      targetEmail: reqObj.email || '',
      refId: reqObj.id
    });
  }

  res.json(reqObj);
}

export async function deleteServiceRequest(req, res) {
  const sid = String(req.params.id || '');
  try {
    if (getIsMongoConnected()) await ServiceRequest.findOneAndDelete({ id: sid });
  } catch {}
  db.serviceRequests = db.serviceRequests.filter(s => s.id !== sid);
  saveDb();
  res.json({ success: true });
}
