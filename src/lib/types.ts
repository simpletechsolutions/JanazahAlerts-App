export type Place = { postcode: string; lat: number; lng: number };

/** Firestore `janazahs/{id}`. `startsAt` is a Firestore Timestamp in the database, a Date here. */
export type Janazah = {
  id: string;
  name: string; // the deceased
  mosqueName: string;
  address: string;
  postcode: string;
  lat: number;
  lng: number;
  startsAt: Date;
  notes: string; // e.g. "After Zuhr", may be empty
  postedBy: string; // uid
};

export type MosqueStatus = "pending" | "approved" | "rejected";

/** Firestore `mosques/{uid}`: a mosque's request to post, keyed by its user id. */
export type Mosque = {
  uid: string;
  name: string;
  address: string;
  postcode: string;
  phone: string;
  email: string;
  status: MosqueStatus;
  createdAt: Date;
};
