
import { FeedbackLoop, TillageType, ResidueManagement, StrawStrategy, SimulationParams, SoilType } from './types';

export const FEEDBACK_DEFINITIONS: FeedbackLoop[] = [
  {
    id: 'F1',
    name: 'Residue Incorporation',
    type: 'positive',
    description: 'Mixing crop residues into the soil profile increases SOM pool input.',
    active: false,
    valueChange: 0
  },
  {
    id: 'F2',
    name: 'Bulk Density Change',
    type: 'positive',
    description: 'Tillage alters soil porosity, affecting water retention and air permeability.',
    active: false,
    valueChange: 0
  },
  {
    id: 'F3',
    name: 'Soil Moisture Dynamics',
    type: 'ambiguous',
    description: 'Changes in evaporation and infiltration capacity due to surface cover.',
    active: false,
    valueChange: 0
  },
  {
    id: 'F4',
    name: 'N Mineralization',
    type: 'positive',
    description: 'Rate at which organic N is converted to plant-available forms.',
    active: false,
    valueChange: 0
  },
  {
    id: 'F5',
    name: 'CO2 Emission (Respiration)',
    type: 'negative',
    description: 'Heterotrophic respiration rates leading to Carbon loss.',
    active: false,
    valueChange: 0
  }
];

// Mock logic to simulate biophysical coupling results
export const calculateMockResults = (params: SimulationParams) => {
    const baseYield = 6000; // kg/ha
    const baseSOC = 40; // tons/ha
    const baseGHG = 1500; // kg CO2e/ha

    let yieldMod = 1.0;
    let socMod = 1.0;
    let ghgMod = 1.0;

    // Helper to categorize the 12 spatial models
    const isDeepDisturbance = [
        TillageType.DEEP_ROTARY,
        TillageType.PLOWING_BURYING,
        TillageType.SPIRAL_CONVEYOR,
        TillageType.UNDER_SOIL_DEEP,
        TillageType.DITCH_BURIAL,
        TillageType.TRENCH_MIXED
    ].includes(params.tillage);

    const isSurfaceMulch = [
        TillageType.EVEN_SPREADING_STUBBLE,
        TillageType.NO_STUBBLE_SPREADING,
        TillageType.INTER_ROW_MULCHING,
        TillageType.SEEDBED_COLLECTION
    ].includes(params.tillage);

    // Apply Tillage Logic based on spatial depth
    if (isSurfaceMulch) {
        yieldMod *= 0.95;
        socMod *= 1.15;
        ghgMod *= 0.6;
    } else if (isDeepDisturbance) {
        yieldMod *= 1.12;
        socMod *= 0.85;
        ghgMod *= 1.5;
    } else {
        yieldMod *= 1.05; 
        socMod *= 0.95;   
        ghgMod *= 1.1;    
    }

    // Apply Residue Temporal Variant Logic
    if (params.residue === ResidueManagement.DECOMPOSER_AGENT) {
        yieldMod *= 1.08;
        ghgMod *= 1.2;
        socMod *= 0.95;
    } else if (params.residue === ResidueManagement.FILM_MULCHING) {
        yieldMod *= 1.15;
        socMod *= 1.05;
        ghgMod *= 0.9;
    }

    // Climate & Fertilizer Interactions (LPJmL-5.0 Simplified)
    // Temperature effect on respiration (Q10 logic)
    const tempFactor = Math.pow(2, (params.avgTemperature - 15) / 10);
    ghgMod *= tempFactor;
    socMod *= (1 / tempFactor); // Higher temp = faster SOC loss

    // Rainfall effect on yield and GHG (N2O/CH4)
    if (params.annualRainfall > 1200) {
        ghgMod *= 1.3; // Denitrification/Anaerobic emissions
        yieldMod *= 0.9; // Waterlogging risk
    } else if (params.annualRainfall < 800) {
        yieldMod *= 0.8; // Drought stress
        ghgMod *= 0.7; // Reduced microbial activity
    }

    // Fertilizer N effect on GHG (N2O)
    const nFactor = 1 + (params.fertilizerN / 200) * 0.5;
    ghgMod *= nFactor;

    const timeSeries = Array.from({ length: params.years }).map((_, i) => {
        const noise = 0.95 + Math.random() * 0.1;
        const year = 2024 + i;
        
        // SOC accumulates or degrades over time
        const annualSOCChange = (socMod - 1.0) * 0.5; // 0.5t/ha/yr max change
        const currentSOC = baseSOC * socMod * (1 + (i * (isSurfaceMulch ? 0.01 : -0.01))) + (i * annualSOCChange);

        return {
            year,
            yieldRice: baseYield * yieldMod * noise * (1 + (i * 0.01)),
            yieldWheat: (baseYield * 0.8) * yieldMod * noise * (1 + (i * 0.01)),
            soc: currentSOC,
            ghg: baseGHG * ghgMod * noise
        };
    });

    return { timeSeries };
};

// Representative subset of the 36 strategies mentioned in the text
export const STRAW_STRATEGIES: StrawStrategy[] = [
    { id: '1', code: 'RW-S01', crop: 'Rice', method: 'Deep Ploughing Incorporation', depth: '>20cm', timing: 'Post-harvest', socImpact: 'High', ghgPotential: 'High', economicCost: 85 },
    { id: '2', code: 'RW-S02', crop: 'Rice', method: 'Rotary Tillage Mixing', depth: '10-15cm', timing: 'Post-harvest', socImpact: 'Medium', ghgPotential: 'Medium', economicCost: 60 },
    { id: '3', code: 'RW-S03', crop: 'Wheat', method: 'No-Till Surface Mulch', depth: '0cm', timing: 'Winter Season', socImpact: 'Medium', ghgPotential: 'Low', economicCost: 20 },
    { id: '4', code: 'RW-S04', crop: 'Wheat', method: 'Strip-Till Retention', depth: '5cm', timing: 'Pre-sowing', socImpact: 'Low', ghgPotential: 'Low', economicCost: 45 },
    { id: '5', code: 'RW-S05', crop: 'Rice', method: 'Ditch-Burial', depth: '30cm', timing: 'Post-harvest', socImpact: 'High', ghgPotential: 'Medium', economicCost: 90 },
    { id: '6', code: 'RW-S06', crop: 'Wheat', method: 'Crushed & Incorporated', depth: '10cm', timing: 'Post-harvest', socImpact: 'Medium', ghgPotential: 'High', economicCost: 55 },
    { id: '7', code: 'RW-S12', crop: 'Rice', method: 'Bio-char Conversion', depth: 'Variable', timing: 'Off-site', socImpact: 'High', ghgPotential: 'Low', economicCost: 95 },
    { id: '8', code: 'RW-S18', crop: 'Wheat', method: 'Chopped Surface Coverage', depth: '0cm', timing: 'Winter Season', socImpact: 'Medium', ghgPotential: 'Low', economicCost: 25 },
];

export const TILLAGE_INFO: Record<TillageType, string> = {
  [TillageType.TOPSOIL_SHALLOW]: "Shallow rotary tillage (5-10cm) mixing straw into topsoil. Promotes rapid surface decomposition but restricts deep root penetration.",
  [TillageType.CONVENTIONAL_ROTARY]: "Standard rotary tillage (10-15cm) incorporating straw. Balances nutrient release with moderate soil structure disturbance.",
  [TillageType.DEEP_ROTARY]: "Deep rotary tillage (>15cm) for complete straw burial. Enhances soil aeration and expands the effective crop rooting zone.",
  [TillageType.EVEN_SPREADING_STUBBLE]: "Uniform straw spreading over retained stubble. Maximizes surface cover to reduce erosion and conserve moisture.",
  [TillageType.NO_STUBBLE_SPREADING]: "Stubble removal followed by uniform straw mulch. Regulates soil temperature and moisture without standing residue issues.",
  [TillageType.INTER_ROW_MULCHING]: "Concentrates straw mulch between crop rows. Optimizes moisture in the root zone while keeping seeding lines clean.",
  [TillageType.SEEDBED_COLLECTION]: "Clears straw from planting strips to form a clean seedbed. Ensures high seed-to-soil contact for precision planting.",
  [TillageType.PLOWING_BURYING]: "Inverts soil with mouldboard plows to bury straw deep (15-20cm). Accelerates decomposition in moist subsurface layers.",
  [TillageType.SPIRAL_CONVEYOR]: "Uses spiral augers to vertically convey and bury straw deep, breaking hardpans and distributing organic matter.",
  [TillageType.UNDER_SOIL_DEEP]: "Subsoiling technique that buries straw below the tillage layer without surface inversion, preserving topsoil structure.",
  [TillageType.DITCH_BURIAL]: "Excavates ditches to bury concentrated straw layers. Creates nutrient-rich zones and improves localized field drainage.",
  [TillageType.TRENCH_MIXED]: "Mixes straw with soil within excavated trenches. Prevents anaerobic layers and enhances deep-soil fertility."
};

export const RESIDUE_INFO: Record<ResidueManagement, string> = {
  [ResidueManagement.BASE_SPATIAL]: "Base Spatial Mode (Control): The fundamental spatial technique without temporal additives or enhancements.",
  [ResidueManagement.FILM_MULCHING]: "Film Mulching Variant: Adds biodegradable film mulch to regulate soil moisture/temp, accelerating decomposition and extending water availability.",
  [ResidueManagement.DECOMPOSER_AGENT]: "Decomposer-Agent Variant: Adds microbial/chemical agents to accelerate straw breakdown and rapid nutrient release (N-mineralization)."
};

export const SOIL_INFO: Record<SoilType, string> = {
  [SoilType.CLAY_LOAM]: "Properties: High Water Holding Capacity (WHC). Clay particles physically protect SOC from oxidation. Slower drainage may affect aeration under no-till.",
  [SoilType.SANDY_LOAM]: "Properties: High aeration and drainage. Promotes rapid microbial activity and faster SOM turnover/loss. Lower natural fertility requires careful residue management.",
  [SoilType.SILT]: "Properties: Moderate WHC. Prone to surface crusting and compaction. Supports good root penetration if structure is maintained; highly responsive to tillage intensity."
};

// 6x6 Matrix Data for AI Simulation (Mocked for reference)
export const STRAW_DATA = [
  {
    ID: "M1-T1",
    Technique_Name: "Surface Mulching (Control)",
    Input_Tillage_Depth_cm: "0",
    Input_Initial_pH: "7.0",
    "Input_Soil_Moisture_%": "15-25",
    Input_Available_Phosphorus_mg_kg: "20-30",
    "Input_Straw length cm": "5-15",
    Temporal_Mode: "Sync",
    Recommendation_Label: "Standard",
    "Outcome_SOC_Change_%": "1.2",
    "Outcome_Yield_Change_%": "0.5",
    Outcome_Sustainability_Score: "75",
    Outcome_Net_GWP_CO2eq: "800",
    "Key Technical Indicators": "Low disturbance, good moisture retention",
    "Spatial Distribution": "Surface"
  },
  {
    ID: "M2-T1",
    Technique_Name: "Shallow Rotary Mixing",
    Input_Tillage_Depth_cm: "5-10",
    Input_Initial_pH: "6.8",
    "Input_Soil_Moisture_%": "18-24",
    Input_Available_Phosphorus_mg_kg: "25",
    "Input_Straw length cm": "5-10",
    Temporal_Mode: "Sync",
    Recommendation_Label: "Recommended for Clay",
    "Outcome_SOC_Change_%": "0.8",
    "Outcome_Yield_Change_%": "2.5",
    Outcome_Sustainability_Score: "82",
    Outcome_Net_GWP_CO2eq: "950",
    "Key Technical Indicators": "Balanced mineralization and aeration",
    "Spatial Distribution": "Mixed Topsoil"
  },
  {
    ID: "M3-T2",
    Technique_Name: "Conventional Rotary w/ Decay",
    Input_Tillage_Depth_cm: "12-15",
    Input_Initial_pH: "7.2",
    "Input_Soil_Moisture_%": "20-28",
    Input_Available_Phosphorus_mg_kg: "30",
    "Input_Straw length cm": "8-12",
    Temporal_Mode: "Decomposer Agent",
    Recommendation_Label: "Highly Recommended",
    "Outcome_SOC_Change_%": "1.5",
    "Outcome_Yield_Change_%": "5.0",
    Outcome_Sustainability_Score: "94",
    Outcome_Net_GWP_CO2eq: "1100",
    "Key Technical Indicators": "Accelerated nutrient release, good structure",
    "Spatial Distribution": "Incorporated"
  },
  {
    ID: "M4-F1",
    Technique_Name: "Deep Rotary + Film",
    Input_Tillage_Depth_cm: "18-25",
    Input_Initial_pH: "7.0",
    "Input_Soil_Moisture_%": "15-20",
    Input_Available_Phosphorus_mg_kg: "25",
    "Input_Straw length cm": "10-18",
    Temporal_Mode: "Film Mulching",
    Recommendation_Label: "Drought Resilient",
    "Outcome_SOC_Change_%": "0.5",
    "Outcome_Yield_Change_%": "8.5",
    Outcome_Sustainability_Score: "88",
    Outcome_Net_GWP_CO2eq: "1250",
    "Key Technical Indicators": "Deep rooting, water conservation",
    "Spatial Distribution": "Deep Buried"
  },
  {
    ID: "M5-T1",
    Technique_Name: "Inversion Ploughing",
    Input_Tillage_Depth_cm: "20-30",
    Input_Initial_pH: "6.5",
    "Input_Soil_Moisture_%": "22-28",
    Input_Available_Phosphorus_mg_kg: "20",
    "Input_Straw length cm": "15-20",
    Temporal_Mode: "Sync",
    Recommendation_Label: "Restricted",
    "Outcome_SOC_Change_%": "-0.5",
    "Outcome_Yield_Change_%": "6.0",
    Outcome_Sustainability_Score: "60",
    Outcome_Net_GWP_CO2eq: "1600",
    "Key Technical Indicators": "High oxidation risk, good weed control",
    "Spatial Distribution": "Deep Inversion"
  },
  {
    ID: "M6-B2",
    Technique_Name: "Trench Burial + Bio-Agents",
    Input_Tillage_Depth_cm: "30-40",
    Input_Initial_pH: "7.5",
    "Input_Soil_Moisture_%": "24-30",
    Input_Available_Phosphorus_mg_kg: "35",
    "Input_Straw length cm": "10-25",
    Temporal_Mode: "Decomposer Agent",
    Recommendation_Label: "Soil Remediation",
    "Outcome_SOC_Change_%": "2.8",
    "Outcome_Yield_Change_%": "3.2",
    Outcome_Sustainability_Score: "91",
    Outcome_Net_GWP_CO2eq: "1050",
    "Key Technical Indicators": "Localized fertility hotspots, breaks hardpan",
    "Spatial Distribution": "Trench Concentrated"
  }
];
