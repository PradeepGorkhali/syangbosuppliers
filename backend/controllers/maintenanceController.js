import { db, saveDb, getIsMongoConnected } from '../config/db.js';
import { MaintenanceRequest } from '../models/schemas.js';
import { triggerNotification } from '../utils/notify.js';

export async function listMaintenanceRequests(req, res) {
  let list = [...db.maintenanceRequests];
  try {
    if (getIsMongoConnected()) {
      const mongoList = await MaintenanceRequest.find().sort({ createdAt: -1 });
      if (mongoList.length > 0) list = mongoList;
    }
  } catch {}

  const techUsername = req.query.technicianUsername ? String(req.query.technicianUsername).toLowerCase() : '';
  const techId = req.query.technicianId ? String(req.query.technicianId) : '';
  if (techUsername || techId) {
    list = list.filter(
      m =>
        (techUsername && String(m.technicianUsername || '').toLowerCase() === techUsername) ||
        (techId && m.technicianId === techId)
    );
  }
  res.json(list);
}

export async function createMaintenanceRequest(req, res) {
  const mntId = 'MNT-' + Math.floor(8000 + Math.random() * 1000);
  const newMnt = {
    id: mntId,
    ...req.body,
    status: 'New Request',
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
    if (getIsMongoConnected()) await MaintenanceRequest.create(newMnt);
  } catch {}
  db.maintenanceRequests.unshift(newMnt);
  saveDb();

  triggerNotification({
    title: `New Repair Booking (#${mntId})`,
    message: `Maintenance received for ${newMnt.productName} from ${newMnt.customerName}.`,
    targetRole: 'admin',
    refId: mntId
  });
  res.status(201).json(newMnt);
}

export async function updateMaintenanceRequest(req, res) {
  const mid = String(req.params.id || '');
  const mnt = db.maintenanceRequests.find(m => m.id === mid);
  if (!mnt) return res.status(404).json({ error: 'Maintenance request not found' });

  const authUser = req.authUser;
  if (authUser?.role === 'technician') {
    const isOwner =
      (authUser.uid && authUser.uid === mnt.technicianId) ||
      (authUser.username && authUser.username.toLowerCase() === String(mnt.technicianUsername || '').toLowerCase());
    if (!isOwner) {
      return res.status(403).json({ error: 'Forbidden: repair job not assigned to you' });
    }
  }

  const prevTechnician = mnt.technicianUsername || mnt.technicianAssigned;
  const prevStatus = mnt.status;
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

  Object.assign(mnt, payload);

  if (authUser?.role !== 'technician' && req.body.sendScheduleToCustomer) {
    mnt.scheduleSentToCustomer = true;
  }

  saveDb();

  try {
    if (getIsMongoConnected()) await MaintenanceRequest.findOneAndUpdate({ id: mid }, mnt);
  } catch {}

  // 1. Admin assigns repair to specific technician -> Notify that technician with sound
  const newTechnician = mnt.technicianUsername || mnt.technicianAssigned;
  if (newTechnician && newTechnician !== prevTechnician) {
    triggerNotification({
      title: `Repair Assigned (#${mnt.id})`,
      message: `${mnt.productName} (${mnt.brand}) for ${mnt.customerName}. Issue: ${mnt.problemDescription}`,
      targetRole: 'technician',
      targetUserId: mnt.technicianId || '',
      targetUsername: mnt.technicianUsername || '',
      refId: mnt.id
    });
  }

  // 2. Technician updates status to Work in Progress or Completed -> Notify Admin with sound
  if (actorRole === 'technician' && mnt.status !== prevStatus) {
    triggerNotification({
      title: `Repair Status Updated (#${mnt.id})`,
      message: `${mnt.technicianAssigned || 'Technician'} marked ${mnt.productName} as "${mnt.status}".`,
      targetRole: 'admin',
      refId: mnt.id
    });
  }

  // 3. Admin sends scheduled pickup date & time to customer -> Notify Customer
  if (req.body.sendScheduleToCustomer && mnt.pickupDate) {
    mnt.scheduleSentToCustomer = true;
    saveDb();
    triggerNotification({
      title: `Pickup Scheduled (#${mnt.id})`,
      message: `${mnt.productName} is scheduled for collection on ${mnt.pickupDate}${mnt.pickupTime ? ` at ${mnt.pickupTime}` : ''}.${mnt.adminRemarks ? ` Note: ${mnt.adminRemarks}` : ''}`,
      targetRole: 'customer',
      targetEmail: mnt.email || '',
      refId: mnt.id
    });
  }

  res.json(mnt);
}

export async function deleteMaintenanceRequest(req, res) {
  const mid = String(req.params.id || '');
  try {
    if (getIsMongoConnected()) await MaintenanceRequest.findOneAndDelete({ id: mid });
  } catch {}
  db.maintenanceRequests = db.maintenanceRequests.filter(m => m.id !== mid);
  saveDb();
  res.json({ success: true });
}
