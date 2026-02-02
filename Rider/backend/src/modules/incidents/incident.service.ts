import { randomUUID } from "node:crypto";
import { Incident, IIncident } from "../../models/Incident.js";

type CreateIncidentInput = {
  riderId: string;
  riderPhoneNumber: string;
  type: IIncident["type"];
  description: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  photos?: string[];
  priority?: IIncident["priority"];
};

export const createIncident = async (input: CreateIncidentInput): Promise<IIncident> => {
  const incidentNumber = `INC-${randomUUID().slice(0, 8).toUpperCase()}`;

  const incident = new Incident({
    incidentNumber,
    riderId: input.riderId,
    riderPhoneNumber: input.riderPhoneNumber,
    type: input.type,
    description: input.description,
    location: input.location,
    photos: input.photos || [],
    priority: input.priority || "medium",
    status: "pending",
    reportedAt: new Date(),
  });

  await incident.save();
  return incident;
};

export const getRiderIncidents = async (
  riderId: string,
  limit: number = 20
): Promise<IIncident[]> => {
  return Incident.find({ riderId })
    .sort({ reportedAt: -1 })
    .limit(limit)
    .exec();
};

export const getIncidentById = async (incidentId: string): Promise<IIncident | null> => {
  return Incident.findById(incidentId);
};

