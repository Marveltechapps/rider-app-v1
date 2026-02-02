import { randomUUID } from "node:crypto";
import { Rider, IRider } from "../../models/Rider.js";

type CreateRiderInput = {
  name: string;
  phoneNumber: string;
  email?: string;
  vehicleType: "bike" | "scooter" | "bicycle";
};

type UpdateLocationInput = {
  riderId: string;
  lat: number;
  lng: number;
};

type CreateRiderResult = {
  rider: IRider;
  isNew: boolean;
};

export const createRider = async (
  input: CreateRiderInput
): Promise<CreateRiderResult> => {
  const existing = await Rider.findOne({ phoneNumber: input.phoneNumber });

  if (existing) {
    return { rider: existing, isNew: false };
  }

  const riderId = `rider-${randomUUID().slice(0, 8)}`;

  const rider = new Rider({
    riderId,
    name: input.name,
    phoneNumber: input.phoneNumber,
    email: input.email,
    vehicle: {
      type: input.vehicleType,
    },
    status: "pending",
    availability: "offline",
  });

  try {
    await rider.save();
  } catch (error: any) {
    if (error?.code === 11000) {
      throw new Error("Phone number already registered. Please log in instead.");
    }
    throw error;
  }

  return { rider, isNew: true };
};

export const getRiderById = async (riderId: string): Promise<IRider | null> => {
  return Rider.findOne({ riderId });
};

export const getRiderByPhone = async (phoneNumber: string): Promise<IRider | null> => {
  return Rider.findOne({ phoneNumber });
};

export const updateRiderLocation = async (input: UpdateLocationInput): Promise<IRider | null> => {
  return Rider.findOneAndUpdate(
    { riderId: input.riderId },
    {
      currentLocation: {
        lat: input.lat,
        lng: input.lng,
        updatedAt: new Date(),
      },
    },
    { new: true }
  );
};

export const startShift = async (
  riderId: string,
  warehouseCode: string
): Promise<IRider | null> => {
  const shiftId = `shift-${randomUUID().slice(0, 8)}`;

  return Rider.findOneAndUpdate(
    { riderId, status: "approved" },
    {
      currentShift: {
        shiftId,
        startedAt: new Date(),
        warehouseCode,
      },
      availability: "available",
    },
    { new: true }
  );
};

export const endShift = async (riderId: string): Promise<IRider | null> => {
  return Rider.findOneAndUpdate(
    { riderId },
    {
      $unset: { currentShift: "" },
      availability: "offline",
    },
    { new: true }
  );
};

export const setAvailability = async (
  riderId: string,
  availability: "available" | "busy" | "offline"
): Promise<IRider | null> => {
  return Rider.findOneAndUpdate(
    { riderId },
    { availability },
    { new: true }
  );
};

export const getRiderStats = async (riderId: string) => {
  const rider = await Rider.findOne({ riderId });

  if (!rider) {
    throw new Error("Rider not found");
  }

  return {
    riderId: rider.riderId,
    name: rider.name,
    stats: {
      ...rider.stats,
      averageRating: rider.stats.averageRating || 0,
      totalRatings: rider.stats.totalRatings || 0,
    },
    earnings: rider.earnings,
    status: rider.status,
    availability: rider.availability,
  };
};

export const updateRiderProfile = async (
  riderId: string,
  updates: {
    name?: string;
    email?: string;
    vehicle?: {
      registrationNumber?: string;
      model?: string;
    };
    bankDetails?: {
      accountNumber?: string;
      ifscCode?: string;
      accountHolderName?: string;
    };
  }
): Promise<IRider | null> => {
  const update: any = {};

  if (updates.name) {
    update.name = updates.name;
  }
  if (updates.email !== undefined) {
    update.email = updates.email;
  }
  if (updates.vehicle) {
    update["vehicle.registrationNumber"] = updates.vehicle.registrationNumber;
    update["vehicle.model"] = updates.vehicle.model;
  }
  if (updates.bankDetails) {
    update["bankDetails.accountNumber"] = updates.bankDetails.accountNumber;
    update["bankDetails.ifscCode"] = updates.bankDetails.ifscCode;
    update["bankDetails.accountHolderName"] = updates.bankDetails.accountHolderName;
  }

  return Rider.findOneAndUpdate({ riderId }, { $set: update }, { new: true });
};

export const uploadDocument = async (
  riderId: string,
  documentType: "drivingLicense" | "vehicleRC" | "aadhar",
  documentUrl: string
): Promise<IRider | null> => {
  const updateField = `documents.${documentType}.documentUrl`;
  return Rider.findOneAndUpdate(
    { riderId },
    { $set: { [updateField]: documentUrl } },
    { new: true }
  );
};
