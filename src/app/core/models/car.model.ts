export type CarStatus = 'live' | 'sold_out' | 'deactivated' | 'deleted' | 'reserved';

export type InspectionStage = 'draft' | 'reviewed' | 'published';

export type CarCondition = 'excellent' | 'good' | 'fair' | 'poor';

/** Matches the existing Carly inspection app: Not Checked / Passed / Warning / Failed */
export type CheckScore = 'not_checked' | 'passed' | 'warning' | 'failed';

export interface CheckItem {
  name: string;
  score: CheckScore;
  note?: string;
}

export interface InspectionSection {
  key:
    | 'mechanical'
    | 'fluids'
    | 'brakes'
    | 'suspensions'
    | 'tyres'
    | 'electronic_diagnostic'
    | 'car_body'
    | 'chassis';
  label: string;
  scorePct: number;
  checks: CheckItem[];
}

export interface TyreSet {
  frontRightBrand: string;
  frontRightStatus: CheckScore;
  frontLeftBrand: string;
  frontLeftStatus: CheckScore;
  rearRightBrand: string;
  rearRightStatus: CheckScore;
  rearLeftBrand: string;
  rearLeftStatus: CheckScore;
  tyreSize: string;
  rimsStatus: CheckScore;
  wheelCapsStatus: CheckScore;
}

export interface ComfortFeatures {
  leatherSeats: boolean;
  pushStartButton: boolean;
  keylessEntry: boolean;
  remoteStart: boolean;
  ambientLighting: boolean;
  powerSeats: boolean;
  memorySeats: boolean;
  massageSeats: boolean;
  heatedCooledSeats: boolean;
  lumbarSupport: boolean;
  softCloseDoor: boolean;
  powerFoldingMirrors: boolean;
  electricRunningBoard: boolean;
  handsFreeLiftgate: boolean;
}

export interface SafetyFeatures {
  ledHeadlights: boolean;
  fogLights: boolean;
  blindSpotMonitor: boolean;
  laneKeepAssist: boolean;
  brakeAssist: boolean;
  collisionWarningSystem: boolean;
  sunroof: boolean;
  panoramicSunroof: boolean;
}

export interface Specification {
  bootSpaceL: number;
  displacementCc: number;
  engineCc: number;
  engineType: string;
  fuelEconomyKmpl: number;
  seatingCapacity: number;
  drivetrain: 'FWD' | 'RWD' | 'AWD' | '4WD';
}

export interface DentMarker {
  /** 0..1 normalized position on the body diagram */
  x: number;
  y: number;
  panel: string;
  severity: 'minor' | 'moderate' | 'major';
  note?: string;
}

export interface DentMap {
  notes: string;
  markers: DentMarker[];
}

export interface CarPhoto {
  url: string;
  caption: string;
  category: 'exterior' | 'interior' | 'engine' | 'odometer' | 'document';
  showOnHomePage: boolean;
}

export interface CarDocument {
  name: string;
  type: 'istimara' | 'service_history' | 'insurance' | 'photo_id' | 'other';
  uploadedAt: string;
  url: string;
}

export interface AccidentRecord {
  date: string;
  severity: 'minor' | 'moderate' | 'major';
  description: string;
  repaired: boolean;
}

export interface ServiceRecord {
  date: string;
  mileageKm: number;
  workshop: string;
  notes: string;
}

export interface InspectionReport {
  overallScorePct: number;
  inspectedAt: string;
  inspectionLocation: string;
  inspectorNotes: string;
  ownerCount: number;
  serviceHistoryAvailable: boolean;
  accidentHistoryAvailable: boolean;
  registrationExpiry: string;
  sections: InspectionSection[];
  tyres: TyreSet;
  comfort: ComfortFeatures;
  safety: SafetyFeatures;
  specification: Specification;
  topFeatures: string[];
  dentMap: DentMap;
  accidents: AccidentRecord[];
  serviceRecords: ServiceRecord[];
}

export interface Car {
  id: string;
  name: string;
  make: string;
  model: string;
  trim: string;
  year: number;
  vin: string;
  plate: string;
  exteriorColor: string;
  interiorColor: string;
  fuelType: 'petrol' | 'diesel' | 'hybrid' | 'electric';
  transmission: 'automatic' | 'manual';
  bodyType: string;
  imageUrl: string;
  photos: CarPhoto[];
  documents: CarDocument[];
  link: string;
  mileageKm: number;
  condition: CarCondition;
  costPriceSar: number;
  listPriceSar: number;
  aiSuggestedPriceSar: number;
  aiSuggestion: 'increase' | 'decrease' | 'hold';
  aiRationale: string;
  status: CarStatus;
  inspectionStage: InspectionStage;
  inspector: string;
  listingOwner: string;
  daysInInventory: number;
  listedAt: string;
  updatedAt: string;
  reservedBy?: string;
  inspection: InspectionReport;
}

export interface CarHistoryEntry {
  id: string;
  carId: string;
  actorName: string;
  actorRole: string;
  action: string;
  field?: string;
  before?: string;
  after?: string;
  at: string;
}
