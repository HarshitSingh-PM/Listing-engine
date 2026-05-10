import {
  AccidentRecord,
  Car,
  CarDocument,
  CarHistoryEntry,
  CarPhoto,
  CheckItem,
  CheckScore,
  ComfortFeatures,
  DentMap,
  DentMarker,
  InspectionReport,
  InspectionSection,
  SafetyFeatures,
  ServiceRecord,
  Specification,
  TyreSet
} from '../models/car.model';
import { AppNotification } from '../models/notification.model';
import { User } from '../models/user.model';

const MAKES_MODELS: { make: string; model: string; trims: string[]; bodyType: string }[] = [
  { make: 'Toyota', model: 'Yaris', trims: ['SE', 'SE+', 'Y'], bodyType: 'Sedan' },
  { make: 'Toyota', model: 'Camry', trims: ['LE', 'GLE', 'GLX'], bodyType: 'Sedan' },
  { make: 'Toyota', model: 'Corolla', trims: ['XLI', 'GLI', 'SE'], bodyType: 'Sedan' },
  { make: 'Hyundai', model: 'Elantra', trims: ['Smart', 'Smart+', 'GLS'], bodyType: 'Sedan' },
  { make: 'Hyundai', model: 'Sonata', trims: ['Smart', 'Comfort', 'Premium'], bodyType: 'Sedan' },
  { make: 'Nissan', model: 'Sunny', trims: ['S', 'SV', 'SL'], bodyType: 'Sedan' },
  { make: 'Nissan', model: 'Altima', trims: ['S', 'SV', 'SL'], bodyType: 'Sedan' },
  { make: 'Kia', model: 'Cerato', trims: ['LX', 'EX', 'GT-Line'], bodyType: 'Sedan' },
  { make: 'Kia', model: 'Sportage', trims: ['LX', 'EX', 'GT-Line'], bodyType: 'SUV' },
  { make: 'Ford', model: 'Edge', trims: ['SE', 'SEL', 'Titanium'], bodyType: 'SUV' },
  { make: 'Chevrolet', model: 'Tahoe', trims: ['LS', 'LT', 'Premier'], bodyType: 'SUV' },
  { make: 'Lexus', model: 'ES 350', trims: ['Standard', 'F-Sport', 'Ultra'], bodyType: 'Sedan' },
  { make: 'Mazda', model: 'CX-5', trims: ['Comfort', 'Sport', 'Signature'], bodyType: 'SUV' },
  { make: 'Honda', model: 'Accord', trims: ['LX', 'EX', 'Touring'], bodyType: 'Sedan' }
];

const COLORS_EXT = ['Pearl White', 'Magnetic Gray', 'Midnight Black', 'Sand Beige', 'Crimson Red', 'Steel Silver'];
const COLORS_INT = ['Black', 'Beige', 'Gray', 'Tan'];
const FUEL_TYPES = ['petrol', 'diesel', 'hybrid', 'electric'] as const;
const TRANSMISSIONS = ['automatic', 'manual'] as const;
const CONDITIONS = ['excellent', 'good', 'fair', 'poor'] as const;
const TYRE_BRANDS = ['Michelin', 'Bridgestone', 'Continental', 'Pirelli', 'Dunlop', 'Hankook', 'Goodyear'];
const TYRE_SIZES = ['205/55 R16', '215/60 R16', '225/45 R17', '235/55 R18', '255/55 R19'];
const ENGINE_TYPES = ['PETROL', 'DIESEL', 'HYBRID', 'ELECTRIC'];
const DRIVETRAINS: ('FWD' | 'RWD' | 'AWD' | '4WD')[] = ['FWD', 'RWD', 'AWD', '4WD'];
const INSPECTORS = ['Omar Al-Harbi', 'Fahad Al-Qahtani', 'Sara Al-Dosari', 'Yousef Al-Ghamdi'];
const LISTERS = ['Layla Al-Otaibi', 'Khalid Al-Mutairi', 'Rana Al-Saud', 'Harshit Singh'];
const LOCATIONS = ['Riyadh - Olaya Center', 'Jeddah - Al Tahlia', 'Dammam - Khobar Branch', 'Mecca - Aziziyah'];

function rand<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}
function randInt(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min + 1));
}
function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}
function bool(p = 0.5): boolean {
  return Math.random() < p;
}

const SCORE_WEIGHTS_NORMAL: [number, number, number, number] = [0.05, 0.78, 0.12, 0.05];
const SCORE_WEIGHTS_WEAK: [number, number, number, number] = [0.05, 0.45, 0.35, 0.15];

function score(weights: [number, number, number, number] = SCORE_WEIGHTS_NORMAL): CheckScore {
  const r = Math.random();
  let acc = 0;
  const states: CheckScore[] = ['not_checked', 'passed', 'warning', 'failed'];
  for (let i = 0; i < states.length; i++) {
    acc += weights[i]!;
    if (r < acc) return states[i]!;
  }
  return 'passed';
}

function makeChecks(items: { name: string; weak?: boolean }[]): CheckItem[] {
  return items.map((it) => {
    const s = score(it.weak ? SCORE_WEIGHTS_WEAK : SCORE_WEIGHTS_NORMAL);
    return {
      name: it.name,
      score: s,
      note:
        s === 'passed' || s === 'not_checked'
          ? undefined
          : s === 'warning'
          ? 'Minor wear, monitor at next service.'
          : 'Failed check — needs attention before sale.'
    };
  });
}

function pctFor(checks: CheckItem[]): number {
  const map: Record<CheckScore, number> = { not_checked: 70, passed: 100, warning: 60, failed: 25 };
  const total = checks.reduce((s, c) => s + map[c.score], 0);
  return Math.round(total / checks.length);
}

function generateSections(): InspectionSection[] {
  const mechanical = makeChecks([
    { name: 'Engine Noise' },
    { name: 'Valve Cover Gasket', weak: true },
    { name: 'Timing Chain Gasket' },
    { name: 'Rear Crank Oil Seal', weak: true },
    { name: 'Tappet Noise' },
    { name: 'Oil Pan Gasket' },
    { name: 'Intake Manifold Gasket' },
    { name: 'Oil Leakage', weak: true },
    { name: 'Water Leak' },
    { name: 'Radiator' },
    { name: 'Engine Belt' },
    { name: 'Water Pump' },
    { name: 'Air Filter', weak: true },
    { name: 'Engine Belt Tensioner' },
    { name: 'Alternator' },
    { name: 'Drive Shaft' },
    { name: 'A/C Compressor' },
    { name: 'A/C Condenser' },
    { name: 'Engine Oil Cooler' },
    { name: 'Engine Mounting' },
    { name: 'Transmission Mounting' },
    { name: 'Transfer Case Mounting' },
    { name: 'Transmission Oil Cooler' },
    { name: 'Transmission Pan Gasket' },
    { name: 'Oil Cooler Pipe' },
    { name: 'Radiator Fan' }
  ]);
  const fluids = makeChecks([
    { name: 'Engine Oil Level' },
    { name: 'Transmission Oil' },
    { name: 'Differential Oil' },
    { name: 'Steering Fluid' },
    { name: 'Coolant' },
    { name: 'Brake Oil' },
    { name: 'Wash Fluid' }
  ]);
  const brakes = makeChecks([
    { name: 'ABS' },
    { name: 'Brake Discs', weak: true },
    { name: 'Brake Pads', weak: true },
    { name: 'Brake Shoe' },
    { name: 'Hand Brake' },
    { name: 'EBS' }
  ]);
  const suspensions = makeChecks([
    { name: 'Shock Absorber' },
    { name: 'Front Left' },
    { name: 'Front Right' },
    { name: 'Rear Left' },
    { name: 'Rear Right' },
    { name: 'Front Left Mount' },
    { name: 'Front Right Mount' },
    { name: 'Rear Left Mount' },
    { name: 'Rear Right Mount' },
    { name: 'Upper Front Left Control Arm' },
    { name: 'Upper Front Right Control Arm' },
    { name: 'Lower Front Left Control Arm' },
    { name: 'Lower Front Right Control Arm' },
    { name: 'Ball Joint Left' },
    { name: 'Ball Joint Right' },
    { name: 'Sway Bar' }
  ]);
  const electronic = makeChecks([
    { name: 'Engine' },
    { name: 'Engine Control Unit' },
    { name: 'Transmission' },
    { name: 'Braking System' },
    { name: 'Airbag System' },
    { name: 'Air Conditioning System' },
    { name: 'Instrument Cluster and Warning Lights' }
  ]);
  const carBody = makeChecks([
    { name: 'Hood / Bonnet' },
    { name: 'Left Front Door' },
    { name: 'Right Front Door' },
    { name: 'Left Rear Door' },
    { name: 'Right Rear Door' },
    { name: 'Left Fender' },
    { name: 'Right Fender' },
    { name: 'Left Quarter Panel', weak: true },
    { name: 'Right Quarter Panel', weak: true },
    { name: 'Left Rocker Panel' },
    { name: 'Right Rocker Panel' },
    { name: 'Boot Door / Trunk' },
    { name: 'Front Bumper', weak: true },
    { name: 'Rear Bumper', weak: true }
  ]);
  const chassis = makeChecks([
    { name: 'Left Front Rail' },
    { name: 'Cowl Panel Firewall' },
    { name: 'Right A Pillar' },
    { name: 'Left A Pillar' },
    { name: 'Right B Pillar' },
    { name: 'Left B Pillar' },
    { name: 'Right C Pillar' },
    { name: 'Left C Pillar' },
    { name: 'Boot Floor' },
    { name: 'Trunk Lock' },
    { name: 'Front Windshield Condition', weak: true },
    { name: 'Rear Windshield Condition' },
    { name: 'Front Right Door Window' },
    { name: 'Front Left Door Window' },
    { name: 'Rear Right Door Window' },
    { name: 'Rear Left Door Window' },
    { name: 'Windscreen Wiper', weak: true },
    { name: 'Right Headlight (Working)' },
    { name: 'Right Headlight (Condition)', weak: true },
    { name: 'Left Headlight (Working)' },
    { name: 'Left Headlight (Condition)', weak: true },
    { name: 'Right Tail Light (Working)' },
    { name: 'Right Tail Light (Condition)' },
    { name: 'Left Tail Light (Working)' },
    { name: 'Left Tail Light (Condition)' },
    { name: 'Fog Lights (Working)' },
    { name: 'Rear Chassis' },
    { name: 'Front Chassis Extension' },
    { name: 'Rear Chassis Extension' },
    { name: 'Lower Cross Member' },
    { name: 'Upper Cross Member' }
  ]);

  const tyresSection: CheckItem[] = makeChecks([
    { name: 'Front Right Tyre' },
    { name: 'Front Left Tyre' },
    { name: 'Rear Right Tyre' },
    { name: 'Rear Left Tyre' },
    { name: 'Spare Tyre' }
  ]);

  return [
    { key: 'mechanical', label: 'Mechanical', scorePct: pctFor(mechanical), checks: mechanical },
    { key: 'fluids', label: 'Fluids', scorePct: pctFor(fluids), checks: fluids },
    { key: 'brakes', label: 'Brakes', scorePct: pctFor(brakes), checks: brakes },
    { key: 'suspensions', label: 'Suspensions', scorePct: pctFor(suspensions), checks: suspensions },
    { key: 'tyres', label: 'Tyres', scorePct: pctFor(tyresSection), checks: tyresSection },
    { key: 'electronic_diagnostic', label: 'Electronic Diagnostic', scorePct: pctFor(electronic), checks: electronic },
    { key: 'car_body', label: 'Car Body', scorePct: pctFor(carBody), checks: carBody },
    { key: 'chassis', label: 'Chassis & Glass', scorePct: pctFor(chassis), checks: chassis }
  ];
}

function generateTyres(): TyreSet {
  return {
    frontRightBrand: rand(TYRE_BRANDS),
    frontRightStatus: score(),
    frontLeftBrand: rand(TYRE_BRANDS),
    frontLeftStatus: score(),
    rearRightBrand: rand(TYRE_BRANDS),
    rearRightStatus: score(),
    rearLeftBrand: rand(TYRE_BRANDS),
    rearLeftStatus: score(),
    tyreSize: rand(TYRE_SIZES),
    rimsStatus: score(),
    wheelCapsStatus: score()
  };
}

function generateComfort(): ComfortFeatures {
  return {
    leatherSeats: bool(0.55),
    pushStartButton: bool(0.7),
    keylessEntry: bool(0.7),
    remoteStart: bool(0.3),
    ambientLighting: bool(0.4),
    powerSeats: bool(0.55),
    memorySeats: bool(0.3),
    massageSeats: bool(0.1),
    heatedCooledSeats: bool(0.4),
    lumbarSupport: bool(0.5),
    softCloseDoor: bool(0.15),
    powerFoldingMirrors: bool(0.6),
    electricRunningBoard: bool(0.1),
    handsFreeLiftgate: bool(0.25)
  };
}

function generateSafety(): SafetyFeatures {
  return {
    ledHeadlights: bool(0.7),
    fogLights: bool(0.65),
    blindSpotMonitor: bool(0.4),
    laneKeepAssist: bool(0.35),
    brakeAssist: bool(0.6),
    collisionWarningSystem: bool(0.4),
    sunroof: bool(0.35),
    panoramicSunroof: bool(0.15)
  };
}

function generateSpecification(): Specification {
  const cc = rand([1300, 1500, 1600, 1800, 2000, 2500, 3000, 3500]);
  return {
    bootSpaceL: rand([350, 420, 480, 510, 580, 620]),
    displacementCc: cc,
    engineCc: cc,
    engineType: rand(ENGINE_TYPES),
    fuelEconomyKmpl: randInt(12, 22),
    seatingCapacity: rand([4, 5, 5, 5, 7]),
    drivetrain: rand(DRIVETRAINS)
  };
}

const POSSIBLE_TOP_FEATURES = [
  'Apple CarPlay & Android Auto',
  'Wireless Charging',
  '360° Camera',
  'Adaptive Cruise Control',
  'Heads-Up Display',
  'Premium JBL/Bose Audio',
  'Auto-Dimming Mirror',
  'Rain-Sensing Wipers',
  'Auto-Parking Assist',
  'Front Ventilated Seats'
];

function generateTopFeatures(): string[] {
  const count = randInt(3, 6);
  const shuffled = [...POSSIBLE_TOP_FEATURES].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

const PANELS = [
  'Hood',
  'Front Bumper',
  'Front Left Door',
  'Front Right Door',
  'Rear Left Door',
  'Rear Right Door',
  'Trunk',
  'Rear Bumper',
  'Roof'
];

function generateDentMap(): DentMap {
  if (Math.random() < 0.35) return { notes: 'No visible dents on inspection.', markers: [] };
  const count = randInt(1, 4);
  const markers: DentMarker[] = [];
  for (let i = 0; i < count; i++) {
    markers.push({
      x: 0.1 + Math.random() * 0.8,
      y: 0.1 + Math.random() * 0.8,
      panel: rand(PANELS),
      severity: rand(['minor', 'moderate', 'major'] as const),
      note: rand(['Pin dent — paintless repair candidate.', 'Light scratch with minor dent.', 'Larger dent, panel beat needed.'])
    });
  }
  return {
    notes: `${count} marker(s) recorded; see annotated diagram.`,
    markers
  };
}

function generatePhotos(seed: number): CarPhoto[] {
  const cats: { c: CarPhoto['category']; cap: string; show: boolean }[] = [
    { c: 'exterior', cap: 'Front 3/4 view', show: true },
    { c: 'exterior', cap: 'Rear 3/4 view', show: true },
    { c: 'exterior', cap: 'Driver side profile', show: true },
    { c: 'exterior', cap: 'Passenger side profile', show: false },
    { c: 'exterior', cap: 'Front grille', show: false },
    { c: 'exterior', cap: 'Rear lights', show: false },
    { c: 'interior', cap: 'Driver seat & dashboard', show: true },
    { c: 'interior', cap: 'Center console', show: false },
    { c: 'interior', cap: 'Rear seats', show: true },
    { c: 'interior', cap: 'Trunk space', show: false },
    { c: 'engine', cap: 'Engine bay overview', show: false },
    { c: 'odometer', cap: 'Odometer reading', show: false },
    { c: 'document', cap: 'Istimara (Saudi reg.)', show: false }
  ];
  return cats.map((x, i) => ({
    url: `https://picsum.photos/seed/carly-${seed}-${i}/640/420`,
    caption: x.cap,
    category: x.c,
    showOnHomePage: x.show
  }));
}

function generateDocuments(seed: number): CarDocument[] {
  return [
    { name: 'Istimara (Saudi registration)', type: 'istimara', uploadedAt: isoDaysAgo(randInt(1, 12)), url: `#doc-istimara-${seed}` },
    { name: 'Service history booklet', type: 'service_history', uploadedAt: isoDaysAgo(randInt(2, 14)), url: `#doc-service-${seed}` },
    { name: 'Insurance certificate', type: 'insurance', uploadedAt: isoDaysAgo(randInt(1, 8)), url: `#doc-insurance-${seed}` },
    { name: 'Owner photo ID', type: 'photo_id', uploadedAt: isoDaysAgo(randInt(1, 8)), url: `#doc-id-${seed}` }
  ];
}

function generateAccidents(): AccidentRecord[] {
  if (Math.random() < 0.55) return [];
  const count = randInt(1, 2);
  const out: AccidentRecord[] = [];
  for (let i = 0; i < count; i++) {
    const sev = rand(['minor', 'moderate', 'major'] as const);
    out.push({
      date: isoDaysAgo(randInt(180, 1500)),
      severity: sev,
      description:
        sev === 'minor'
          ? 'Cosmetic damage to rear bumper, repainted.'
          : sev === 'moderate'
          ? 'Front-right fender replaced after low-speed impact.'
          : 'Front-end collision; chassis aligned, airbags replaced.',
      repaired: true
    });
  }
  return out;
}

function generateServiceRecords(mileage: number): ServiceRecord[] {
  const out: ServiceRecord[] = [];
  let miles = Math.max(5000, mileage - randInt(2000, 8000));
  let dateBack = randInt(15, 90);
  for (let i = 0; i < randInt(2, 5); i++) {
    out.push({
      date: isoDaysAgo(dateBack),
      mileageKm: miles,
      workshop: rand(['Authorized dealer', 'Carly Inspection Center', 'Toyota Service Riyadh', 'Hyundai Service Jeddah']),
      notes: rand([
        'Full service: oil + filters, tire rotation, brake fluid top-up.',
        'Major service: timing belt, coolant flush, plugs.',
        'Tyre replacement, alignment, wheel balancing.',
        'AC re-gas, cabin filter, software update.'
      ])
    });
    miles -= randInt(8000, 18000);
    dateBack += randInt(120, 365);
  }
  return out;
}

function generateInspection(mileage: number, condition: typeof CONDITIONS[number]): InspectionReport {
  const sections = generateSections();
  const overall = Math.round(sections.reduce((s, x) => s + x.scorePct, 0) / sections.length);
  const accidents = generateAccidents();
  const exp = new Date();
  exp.setMonth(exp.getMonth() + randInt(-2, 14));
  return {
    overallScorePct: overall,
    inspectedAt: isoDaysAgo(randInt(1, 14)),
    inspectionLocation: rand(LOCATIONS),
    inspectorNotes:
      condition === 'excellent'
        ? 'Extremely well kept. Minor cosmetic wear consistent with age. Cleared for listing.'
        : condition === 'good'
        ? 'Good overall condition. A few minor advisories noted on attention items.'
        : condition === 'fair'
        ? 'Functional but shows wear. Recommend addressing flagged items before pricing.'
        : 'Several issues flagged. Recommend re-inspection or price adjustment.',
    ownerCount: randInt(1, 3),
    serviceHistoryAvailable: Math.random() > 0.2,
    accidentHistoryAvailable: accidents.length > 0,
    registrationExpiry: exp.toISOString(),
    sections,
    tyres: generateTyres(),
    comfort: generateComfort(),
    safety: generateSafety(),
    specification: generateSpecification(),
    topFeatures: generateTopFeatures(),
    dentMap: generateDentMap(),
    accidents,
    serviceRecords: generateServiceRecords(mileage)
  };
}

function suggestionFor(list: number, ai: number): { s: 'increase' | 'decrease' | 'hold'; r: string } {
  const delta = (ai - list) / list;
  if (delta > 0.05)
    return { s: 'increase', r: `Comparable Saudi listings trade ~${Math.round(delta * 100)}% higher.` };
  if (delta < -0.05)
    return { s: 'decrease', r: `Market shows ~${Math.round(-delta * 100)}% softening for this trim.` };
  return { s: 'hold', r: 'List price is within 5% of fair Saudi-market value.' };
}

export function generateCars(count = 64): Car[] {
  const cars: Car[] = [];
  for (let i = 0; i < count; i++) {
    const mm = rand(MAKES_MODELS);
    const year = randInt(2017, 2024);
    const cost = randInt(28000, 95000);
    const margin = randInt(8, 22) / 100;
    const list = Math.round(cost * (1 + margin) / 500) * 500;
    const aiDelta = (Math.random() - 0.45) * 0.18;
    const ai = Math.round((list * (1 + aiDelta)) / 500) * 500;
    const sug = suggestionFor(list, ai);
    const status = i < 8 ? 'reserved' : i < 14 ? 'sold_out' : i < 18 ? 'deactivated' : i < 21 ? 'deleted' : 'live';
    const stage: 'draft' | 'reviewed' | 'published' =
      status === 'live' || status === 'reserved' || status === 'sold_out'
        ? 'published'
        : i % 3 === 0
        ? 'draft'
        : 'reviewed';
    const days = randInt(1, 120);
    const condition = rand(CONDITIONS);
    const mileageKm = randInt(8000, 180000);
    const photos = generatePhotos(i);

    cars.push({
      id: `car-${String(1000 + i)}`,
      name: `${mm.make} ${mm.model} ${year}`,
      make: mm.make,
      model: mm.model,
      trim: rand(mm.trims),
      year,
      vin: `VIN${randInt(100000, 999999)}${String.fromCharCode(65 + randInt(0, 25))}`,
      plate: `${String.fromCharCode(65 + randInt(0, 25))}${String.fromCharCode(65 + randInt(0, 25))}${String.fromCharCode(65 + randInt(0, 25))} ${randInt(1000, 9999)}`,
      exteriorColor: rand(COLORS_EXT),
      interiorColor: rand(COLORS_INT),
      fuelType: rand(FUEL_TYPES),
      transmission: rand(TRANSMISSIONS),
      bodyType: mm.bodyType,
      imageUrl: photos[0]!.url,
      photos,
      documents: generateDocuments(i),
      link: `https://halacarly.com/sa/en/car/${mm.make.toLowerCase()}-${mm.model.toLowerCase()}-${year}-${1000 + i}`,
      mileageKm,
      condition,
      costPriceSar: cost,
      listPriceSar: list,
      aiSuggestedPriceSar: ai,
      aiSuggestion: sug.s,
      aiRationale: sug.r,
      status,
      inspectionStage: stage,
      inspector: rand(INSPECTORS),
      listingOwner: rand(LISTERS),
      daysInInventory: days,
      listedAt: isoDaysAgo(days),
      updatedAt: isoDaysAgo(randInt(0, Math.min(days, 6))),
      reservedBy: status === 'reserved' ? `Customer #${randInt(1000, 9999)}` : undefined,
      inspection: generateInspection(mileageKm, condition)
    });
  }
  return cars;
}

export function generateHistoryFor(carId: string): CarHistoryEntry[] {
  const actions = [
    { action: 'Inspection submitted', field: undefined, before: undefined, after: undefined },
    { action: 'Reviewed by listing', field: 'condition', before: 'good', after: 'excellent' },
    { action: 'Price updated', field: 'listPriceSar', before: '54000', after: '52500' },
    { action: 'Photos replaced', field: 'images', before: '12', after: '18' },
    { action: 'Published', field: undefined, before: undefined, after: undefined }
  ];
  return actions.map((a, idx) => ({
    id: `${carId}-h-${idx}`,
    carId,
    actorName: rand([...LISTERS, ...INSPECTORS]),
    actorRole: idx === 0 ? 'Inspector' : 'Listing',
    action: a.action,
    field: a.field,
    before: a.before,
    after: a.after,
    at: isoDaysAgo(actions.length - idx)
  }));
}

export function generateNotifications(cars: Car[]): AppNotification[] {
  const out: AppNotification[] = [];
  let n = 0;
  for (const c of cars) {
    if (c.status === 'live' && c.daysInInventory >= 90) {
      out.push({
        id: `n-${++n}`,
        kind: 'inventory_aged_90',
        severity: 'err',
        title: '90+ days in inventory',
        message: `${c.name} has been live for ${c.daysInInventory} days without selling.`,
        carId: c.id,
        carName: c.name,
        createdAt: isoDaysAgo(0),
        read: false
      });
    } else if (c.status === 'live' && c.daysInInventory >= 30) {
      out.push({
        id: `n-${++n}`,
        kind: 'inventory_aged_30',
        severity: 'warn',
        title: '30+ days in inventory',
        message: `${c.name} hit 30 days in stock — consider price review.`,
        carId: c.id,
        carName: c.name,
        createdAt: isoDaysAgo(1),
        read: Math.random() > 0.5
      });
    } else if (c.status === 'live' && c.daysInInventory >= 10) {
      out.push({
        id: `n-${++n}`,
        kind: 'inventory_aged_10',
        severity: 'info',
        title: '10+ days in inventory',
        message: `${c.name} has been listed for ${c.daysInInventory} days.`,
        carId: c.id,
        carName: c.name,
        createdAt: isoDaysAgo(2),
        read: Math.random() > 0.4
      });
    }
    const delta = Math.abs((c.aiSuggestedPriceSar - c.listPriceSar) / c.listPriceSar);
    if (c.status === 'live' && delta > 0.1) {
      out.push({
        id: `n-${++n}`,
        kind: 'price_delta',
        severity: 'warn',
        title: `Price differs ${Math.round(delta * 100)}% from AI`,
        message: `${c.name}: list SAR ${c.listPriceSar.toLocaleString()} vs AI SAR ${c.aiSuggestedPriceSar.toLocaleString()}.`,
        carId: c.id,
        carName: c.name,
        createdAt: isoDaysAgo(0),
        read: false
      });
    }
    if (c.inspectionStage === 'reviewed' && c.daysInInventory >= 3) {
      out.push({
        id: `n-${++n}`,
        kind: 'approval_pending_3d',
        severity: 'warn',
        title: 'Approval pending > 3 days',
        message: `${c.name} is waiting for publish approval.`,
        carId: c.id,
        carName: c.name,
        createdAt: isoDaysAgo(0),
        read: false
      });
    }
    if (c.inspectionStage === 'draft' && c.daysInInventory >= 3) {
      out.push({
        id: `n-${++n}`,
        kind: 'review_pending_3d',
        severity: 'warn',
        title: 'Review pending > 3 days',
        message: `${c.name} draft inspection awaiting listing review.`,
        carId: c.id,
        carName: c.name,
        createdAt: isoDaysAgo(1),
        read: Math.random() > 0.6
      });
    }
  }
  return out.slice(0, 28);
}

export const SAMPLE_TEAM: User[] = [
  { id: 'u-001', name: 'Harshit Singh', email: 'harshit@halacarly.com', role: 'admin', team: 'listing', avatarColor: '#ff5a1f', active: true, createdAt: '2025-09-12T08:30:00Z' },
  { id: 'u-002', name: 'Layla Al-Otaibi', email: 'layla@halacarly.com', role: 'viewer', team: 'procurement', avatarColor: '#3b82f6', active: true, createdAt: '2025-10-03T11:20:00Z' },
  { id: 'u-003', name: 'Khalid Al-Mutairi', email: 'khalid@halacarly.com', role: 'admin', team: 'listing', avatarColor: '#22c55e', active: true, createdAt: '2025-08-19T09:00:00Z' },
  { id: 'u-004', name: 'Omar Al-Harbi', email: 'omar@halacarly.com', role: 'viewer', team: 'inspection', avatarColor: '#f59e0b', active: true, createdAt: '2025-11-12T13:45:00Z' },
  { id: 'u-005', name: 'Rana Al-Saud', email: 'rana@halacarly.com', role: 'admin', team: 'procurement', avatarColor: '#a855f7', active: false, createdAt: '2025-07-04T10:15:00Z' }
];
