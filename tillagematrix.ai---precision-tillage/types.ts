
export enum TillageType {
  TOPSOIL_SHALLOW = "Topsoil Shallow Rotation",
  CONVENTIONAL_ROTARY = "Conventional Rotary Plowing",
  DEEP_ROTARY = "Deep Rotary Plowing",
  EVEN_SPREADING_STUBBLE = "Even Spreading of Stubble Straw",
  NO_STUBBLE_SPREADING = "No Stubble and Even Spreading of Straw",
  INTER_ROW_MULCHING = "Straw Inter-Row Mulching",
  SEEDBED_COLLECTION = "Straw Seedbed Collection",
  PLOWING_BURYING = "Straw Plowing and Burying",
  SPIRAL_CONVEYOR = "Straw Spiral Conveyor Deeply Buried",
  UNDER_SOIL_DEEP = "Under-Soil Straw Deep Burying",
  DITCH_BURIAL = "Straw Ditch Burial",
  TRENCH_MIXED = "Straw Trench Mixed Soil Trench Burying"
}

export enum ResidueManagement {
  BASE_SPATIAL = "Base Spatial Mode (Control)",
  FILM_MULCHING = "Film Mulching Variant",
  DECOMPOSER_AGENT = "Decomposer-Agent Variant"
}

export enum SoilType {
  CLAY_LOAM = "Clay Loam",
  SANDY_LOAM = "Sandy Loam",
  SILT = "Silt"
}

export type SimulationPriority = 'YIELD' | 'CARBON' | 'BALANCED';

export interface SimulationParams {
  tillage: TillageType;
  residue: ResidueManagement;
  soil: SoilType;
  areaHa: number;
  years: number;
  priority: SimulationPriority;
  
  // Experimental Location Factors - Soil
  soilMoisture: string;
  soilPH: string;
  soilBulkDensity: string;
  soilConeIndex: string;
  soilNutrients: string;
  
  // Experimental Location Factors - Straw
  strawCoverage: string;
  strawLength: string;
  strawWetDensity: string;
  strawDryDensity: string;

  // Climate Factors
  avgTemperature: number; // °C
  annualRainfall: number; // mm

  // Fertilizer Application
  fertilizerN: number; // kg/ha
  fertilizerP: number; // kg/ha
  fertilizerK: number; // kg/ha
  fertilizerTiming: string;
  fertilizerForm: string;
}

export interface FeedbackLoop {
  id: string;
  name: string;
  type: 'positive' | 'negative' | 'ambiguous'; // Blue, Red, Black lines from Fig 1
  description: string;
  active: boolean;
  valueChange: number; // Percentage change
}

export interface TimeSeriesData {
  year: number;
  yieldRice: number;
  yieldWheat: number;
  soc: number; // Soil Organic Carbon
  ghg: number; // CO2 eq
}

export interface QAItem {
  question: string;
  answer: string;
  sources?: { title: string, uri: string }[];
}

export interface HGAOptimizationData {
  xiParameter: number; // Tillage Intensity Parameter (0-1)
  optimalXi: number;   // The ideal intensity found by HGA
  convergenceScore: number; // How close user is to optimum (0-100%)
  deltaSOC: number; // Change in SOC
  iterations: number;
}

export interface StrawTechnique {
  ID: string;
  Technique_Name: string;
  Input_Tillage_Depth_cm: string;
  Input_Initial_pH: string;
  "Input_Soil_Moisture_%": string;
  Input_Available_Phosphorus_mg_kg: string;
  "Input_Straw length cm": string;
  Temporal_Mode: string;
  Recommendation_Label: string;
  "Outcome_SOC_Change_%": string;
  "Outcome_Yield_Change_%": string;
  Outcome_Sustainability_Score: string;
  Outcome_Net_GWP_CO2eq: string;
  "Key Technical Indicators": string;
  "Spatial Distribution": string;
}

export interface SimulationResult {
  id: string;
  params: SimulationParams;
  timeSeries: TimeSeriesData[];
  feedbackLoops: FeedbackLoop[];
  aggregateMetrics: {
    totalYield: number;
    avgWaterUseEfficiency: number;
    netCarbonSequestration: number;
  };
  hgaData: HGAOptimizationData; // New field for HGA results
  aiRecommendations: string[];
  scenarioQA: QAItem[];
  matchedStrategy?: StrawTechnique; // New field for matched 6x6 matrix strategy
}

// New Types for Data Acquisition Module
export interface StrawStrategy {
  id: string;
  code: string; // e.g., S-01
  crop: 'Rice' | 'Wheat';
  method: string; // e.g., "Rotary Tillage Incorporation"
  depth: string; // e.g., "15cm"
  timing: string; // e.g., "Post-harvest immediate"
  socImpact: 'High' | 'Medium' | 'Low';
  ghgPotential: 'High' | 'Medium' | 'Low';
  economicCost: number; // Normalized 0-100
}

// --- Enhanced Field Types for Phase 2 ---

export interface FieldHistory {
  year: number;
  season: 'Rice' | 'Wheat';
  strategyApplied: string;
  yield: number; // t/ha
  socChange: number; // g/kg
  roi: number; // Return on Investment ratio
  weatherSummary?: 'Normal' | 'Wet' | 'Dry';
}

export interface OptimizationResult {
  horizon: number;
  sequence: {
    year: number;
    strategy: string;
    reason: string;
  }[];
  projectedOutcomes: {
    yieldIncrease: string;
    socIncrease: string;
    roi: string;
  };
}

export interface SoilZone {
  name: string;
  description: string;
  color: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  r: number; // Radius percentage
}

export interface FieldFeature {
  id: string;
  name: string;
  crop: 'Rice' | 'Wheat' | 'Fallow';
  areaHa: number;
  stressScore: number; // 0-1 (LSTM Output)
  status: 'Healthy' | 'Stress Watch' | 'Critical';
  geometry: string; // Simplified SVG path for demo
  sensorData: {
    moisture: number[];
    temp: number[];
    ndvi: number[];
    dates: string[];
  };
  // Extended Metadata
  soilType?: string;
  elevation?: number;
  created?: string;
  lastModified?: string;
  owner?: string;
  tillageStrategy?: TillageType; // Added property
  residueStrategy?: ResidueManagement; // Added property
  notes?: string;
  analysis?: {
    title: string;
    content: string;
    soilZones?: SoilZone[];
  };
  // New History & Optimization Data
  history?: FieldHistory[]; 
  optimization?: OptimizationResult;
  centroid?: { x: number, y: number };
  archived?: boolean;
  
  // Experimental Location Factors
  soilMoisture?: string;
  soilPH?: string;
  soilBulkDensity?: string;
  soilConeIndex?: string;
  soilNutrients?: string;
  strawCoverage?: string;
  strawLength?: string;
  strawWetDensity?: string;
  strawDryDensity?: string;
}

export interface StudyArea {
  id: string;
  name: string;
  location: string;
  sizeKm2: number;
  created: string;
  status: 'Active' | 'Archived';
  fields: FieldFeature[];
}

export interface WeatherDay {
    date: string;
    tempMax: number;
    tempMin: number;
    precipProb: number;
    windSpeed: number;
    condition: 'Sunny' | 'Cloudy' | 'Rainy';
}

export type ViewState = 'simulator' | 'digital-twin-engine' | 'data-acquisition' | 'field-mapper' | 'reports' | 'configuration';
