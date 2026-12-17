export const getStarWidth = (rating: number): string => `${Math.round(Math.min(5, Math.max(0, rating))) * 20}%`;
