export const dogs = [
  {
    id: 'buddy', name: 'Buddy', breed: 'Labrador Retriever', age: '2 years old', distance: '0.5 mi away',
    tags: ['Dog-friendly', 'People-friendly', 'Loves fetch'], look: 'buddy',
    pos: { x: 30, y: 30 }, fullPos: { x: 28, y: 34 },
  },
  {
    id: 'daisy', name: 'Daisy', breed: 'Cavalier King Charles', age: '4 years old', distance: '0.8 mi away',
    tags: ['People-friendly', 'Calm', 'Shy with big dogs'], look: 'daisy',
    pos: { x: 72, y: 18 }, fullPos: { x: 62, y: 22 },
  },
  {
    id: 'rocky', name: 'Rocky', breed: 'Doberman Mix', age: '3 years old', distance: '1.2 mi away',
    tags: ['High energy', 'Needs space', 'Not dog-friendly'], look: 'rocky',
    pos: { x: 78, y: 52 }, fullPos: { x: 80, y: 58 },
  },
]

export const parkFeatures = ['Grass', 'Fenced', 'Shaded', 'Water Fountain']

export const parks = [
  {
    id: 'riverside', name: 'Riverside Bark Park', distance: '0.4 mi', hours: '6am – 10pm', dogsNow: 7,
    features: ['Grass', 'Water Fountain', 'Shaded'], rating: 4.8,
    pos: { x: 58, y: 74 }, fullPos: { x: 55, y: 72 },
  },
  {
    id: 'oak', name: 'Oak Hollow Dog Run', distance: '0.9 mi', hours: '24 hours', dogsNow: 3,
    features: ['Fenced', 'Shaded'], rating: 4.6,
    pos: { x: 22, y: 60 }, fullPos: { x: 18, y: 64 },
  },
  {
    id: 'meadow', name: 'Sunny Meadow Park', distance: '1.3 mi', hours: '7am – 9pm', dogsNow: 12,
    features: ['Grass', 'Fenced', 'Water Fountain'], rating: 4.9,
    pos: { x: 48, y: 12 }, fullPos: { x: 40, y: 14 },
  },
  {
    id: 'pine', name: 'Pinecrest Paw Field', distance: '1.7 mi', hours: '6am – 8pm', dogsNow: 5,
    features: ['Grass'], rating: 4.4,
    pos: { x: 84, y: 86 }, fullPos: { x: 88, y: 84 },
  },
]

export const testimonials = [
  { quote: 'We found three new play buddies within a week. Max finally has a crew for his morning zoomies!', owner: 'Sarah K.', dog: 'Max', breed: 'Beagle', look: 'max' },
  { quote: 'The Avoid button is a lifesaver. Luna gets anxious around big dogs, and now our walks are calm again.', owner: 'Daniel R.', dog: 'Luna', breed: 'Husky', look: 'luna' },
  { quote: 'I reported a lost stray near the river and the community found its owner in two hours. Amazing app.', owner: 'Maya L.', dog: 'Bella', breed: 'Mixed breed', look: 'bella' },
  { quote: 'The park filters are perfect — I only look for fenced parks with water, and TailTrail nails it every time.', owner: 'James T.', dog: 'Buddy', breed: 'Labrador Retriever', look: 'buddy' },
]
