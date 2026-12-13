export type UserRole = "attendee" | "organizer";

export interface IAuthUser {
  id: number;
  role: UserRole;
}

export interface IErrorField {
  field: string;
  message: string;
}

export interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface ILoginPayload {
  email: string;
  password: string;
}

export interface ICreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface IUpdateEventPayload {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}

export interface ICreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}
