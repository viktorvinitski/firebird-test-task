export interface Train {
  id: string;
  trainNumber: string;
  from: string;
  to: string;
  departureDate: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  seatsLeft: number;
  totalSeats: number;
  carriageClass: string;
  image: string;
}

export interface Station {
  code: string;
  name: string;
  country: string;
}
