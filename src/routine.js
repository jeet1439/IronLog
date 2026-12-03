const photo = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
const chest = photo('photo-1534438327276-14e5300c3a48', 1200)
const legs = photo('photo-1579758629938-03607ccdbaba', 1200)
const back = photo('photo-1581009146145-b5ef050c2e1e', 1200)
const walk = photo('photo-1434596922112-19c563067271', 1200)
const floorPress = photo('photo-1583454110551-21f2fa2afe61')
const dumbbell = photo('photo-1581009146145-b5ef050c2e1e')
const band = photo('photo-1598971639058-fab3c3109a00')
const row = photo('photo-1603287681836-b174ce5074c2')
const squat = photo('photo-1566241142559-40e1dab266c6')
const rdl = photo('photo-1517836357463-d25dfeac3438')
const walkPhoto = photo('photo-1434596922112-19c563067271')
const plank = photo('photo-1566241142559-40e1dab266c6')

const ex = (name, sets, reps, image) => ({ name, sets, reps, image })

export const routine = [
  {
    id: 'monday-chest', day: 'MONDAY', title: 'Chest + side shoulders', focus: 'Chest · side shoulders · core', duration: '35–50 min', image: chest,
    exercises: [
      ex('Push-ups', 3, '5–8', chest),
      ex('Dumbbell floor press', 3, '8–15', floorPress),
      ex('Band lateral raise', 3, '12–20 per side', band),
      ex('Plank', 2, '20–45 sec', plank),
    ],
  },
  {
    id: 'tuesday-back', day: 'TUESDAY', title: 'Back + biceps', focus: 'Back · biceps', duration: '40–55 min', image: back,
    exercises: [
      ex('Supported one-arm dumbbell row, elbow toward hip', 4, '10–20 per side', row),
      ex('Band pull-apart', 3, '12–25', band),
      ex('Dumbbell or band curl', 3, '8–15', dumbbell),
      ex('Band hammer curl', 2, '12–20', band),
    ],
  },
  {
    id: 'thursday-legs', day: 'THURSDAY', title: 'Legs + core', focus: 'Quads · hamstrings · calves · core', duration: '35–50 min', image: legs,
    exercises: [
      ex('Goblet squat', 3, '12–20', squat),
      ex('Dumbbell Romanian deadlift', 3, '10–15', rdl),
      ex('Standing calf raise', 2, '12–20', legs),
      ex('Dead bug', 2, '8–12 per side', plank),
    ],
  },
  {
    id: 'friday-walk', day: 'FRIDAY', title: 'Walk + abs', focus: 'Brisk walk · mobility · abs', duration: '35–50 min', image: walk,
    exercises: [
      ex('Brisk walk', 1, '20–30 min', walkPhoto),
      ex('Shoulder and hip mobility', 1, '5 min', walkPhoto),
      ex('Crunches', 2, '12–15', plank),
      ex('Reverse crunches', 2, '10–12', plank),
      ex('Heel taps', 2, '10–15 per side', plank),
    ],
  },
  {
    id: 'saturday-push', day: 'SATURDAY', title: 'Hard chest, shoulders + triceps', focus: 'Chest · shoulders · triceps', duration: '65–90 min', image: chest,
    exercises: [
      ex('Dumbbell floor press', 4, '8–15', floorPress),
      ex('Push-ups', 3, '5–12', chest),
      ex('Band chest press', 2, '12–20', band),
      ex('Dumbbell or band overhead press', 3, '8–15', dumbbell),
      ex('Band lateral raise', 3, '12–20 per side', band),
      ex('Band triceps extension', 2, '12–20', band),
    ],
  },
  {
    id: 'sunday-legs-back', day: 'SUNDAY', title: 'Hard legs + back', focus: 'Legs · back · calves · core', duration: '65–90 min', image: legs,
    exercises: [
      ex('Dumbbell split squat', 4, '8–15 per leg', squat),
      ex('Dumbbell Romanian deadlift', 3, '10–20', rdl),
      ex('Supported one-arm dumbbell row, elbow slightly out', 4, '10–20 per side', row),
      ex('Band pull-apart', 3, '12–25', band),
      ex('Single-leg calf raise', 3, '12–20 per leg', legs),
      ex('Side plank', 2, '20–40 sec per side', plank),
    ],
  },
]

export const restDay = { day: 'WEDNESDAY', title: 'Rest & recover', focus: 'Full rest day', duration: 'Recovery', rest: true }
