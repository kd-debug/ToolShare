
export type Tool = {
  id: string;
  name: string;
  category: string;
  price: number;
  imageUrl: string;
  rating: number;
  reviews: number;
  dataAiHint: string;
  description?: string;
  minRentDays?: number;
  maxRentDays?: number;
  ownerAddress?: string;
  deliveryAvailable?: boolean;
  deliveryRadius?: number;
  ownerId?: string;
  owner?: {
    id: string;
    name: string;
    avatarUrl: string;
  };
  // Properties for dashboard view
  status?: "Available" | "Rented Out";
  earnings?: number;
};
