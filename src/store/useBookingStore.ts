import { create } from 'zustand';

interface Service {
  id: string;
  name: string;
  price: number;
}

interface BookingState {
  selectedService: Service | null;
  scheduledTime: string | null;
  addressId: string | null;
  notes: string | null;
  setSelectedService: (service: Service | null) => void;
  setScheduledTime: (time: string | null) => void;
  setAddressId: (addressId: string | null) => void;
  setNotes: (notes: string | null) => void;
  clearBooking: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  selectedService: null,
  scheduledTime: null,
  addressId: null,
  notes: null,
  setSelectedService: (selectedService) => set({ selectedService }),
  setScheduledTime: (scheduledTime) => set({ scheduledTime }),
  setAddressId: (addressId) => set({ addressId }),
  setNotes: (notes) => set({ notes }),
  clearBooking: () =>
    set({
      selectedService: null,
      scheduledTime: null,
      addressId: null,
      notes: null,
    }),
}));
