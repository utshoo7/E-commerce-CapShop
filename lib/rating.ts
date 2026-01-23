/**
 * Generate a random rating between 4.4 and 4.9
 * Used for product preview and compare pages
 */
export function getRandomRating(): number {
  const min = 4.4;
  const max = 4.9;
  // Generate random number between min and max with one decimal place
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
}
