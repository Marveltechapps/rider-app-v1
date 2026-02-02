import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  phoneNumber: string;
  name?: string;
  email?: string;
  profilePicture?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: String,
    email: String,
    profilePicture: String,
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.model<IUser>("User", UserSchema);

