import mongoose, { Schema } from 'mongoose';

/** How long a lease lasts unless the runner renews it. */
export const LEASE = 30_000;

/**
 * A slot's lease: its number, the floor that holds it and whose floor it is,
 * whether a runner has claimed it for the floor's one socket (D194), and when
 * it lapses unless the runner renews it.
 */
export interface Slot {
  _id: number;
  floor: string;
  userGUID: string;
  claimed: boolean;
  expiresAt: Date;
}

const SlotSchema = new Schema<Slot>(
  {
    _id: { type: Number, required: true },
    floor: { type: String, required: true, unique: true },
    userGUID: { type: String, required: true, unique: true },
    claimed: { type: Boolean, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { collection: 'arm_slots', versionKey: false }
);

export const Slots =
  (mongoose.models.Slots as mongoose.Model<Slot>) ||
  mongoose.model<Slot>('Slots', SlotSchema);
