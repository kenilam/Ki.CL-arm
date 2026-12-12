import mongoose, { Schema } from 'mongoose';

/** A slot's lease: its number, the floor that holds it and whose floor it is, until the runner stops renewing it. */
export interface Slot {
  _id: number;
  floor: string;
  userGUID: string;
  expiresAt: Date;
}

const SlotSchema = new Schema<Slot>(
  {
    _id: { type: Number, required: true },
    floor: { type: String, required: true, unique: true },
    userGUID: { type: String, required: true, unique: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { collection: 'arm_slots', versionKey: false }
);

export const Slots =
  (mongoose.models.Slots as mongoose.Model<Slot>) ||
  mongoose.model<Slot>('Slots', SlotSchema);
