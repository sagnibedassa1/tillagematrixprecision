
/**
 * Digital Twin Model Wrappers
 * 
 * This module couples the frontend Digital Twin Engine with the logic of:
 * 1. LPJmL 5.0-tillage (Ecosystem/Carbon)
 * 2. DSSAT (Crop/Water)
 * 3. APSIM (Management/Rooting)
 */

export interface LPJmLState {
  soc: number;   // Soil Organic Carbon stock
  straw: number; // Straw residue mass
}

/**
 * Digital twin wrapper for LPJmL tillage effects
 * Calculates carbon flux and residue turnover based on tillage intensity (xi)
 */
export const runLPJmL = (state: LPJmLState, xi: number) => {
    // carbon_flux = state["soc"] * (1 + 0.5 * xi)
    // Modeled as increased mineralization/loss with higher intensity
    const carbon_flux = state.soc * (1 + 0.5 * xi);
    
    // residue_turnover = state["straw"] * (1 + xi)
    // Modeled as accelerated decomposition with higher intensity
    const residue_turnover = state.straw * (1 + xi);
    
    return {
        delta_soc: carbon_flux,
        residue_decay: residue_turnover
    };
};

/**
 * DSSAT Model Wrapper
 * Evaluates effects of soil and climate on yield and water stress
 */
export const runDSSAT = (soilType: string, climate: string) => {
    // Baseline logic from prompt: {"yield": 6.8, "water_stress": 0.32}
    // Added variability for realism based on input
    let yieldVal = 6.8;
    let waterStress = 0.32;

    if (soilType.includes("Sand")) {
        yieldVal -= 0.5;
        waterStress += 0.1;
    }
    if (climate === 'Wet') {
        waterStress -= 0.1;
    }

    return { 
        yield: parseFloat(yieldVal.toFixed(2)), 
        water_stress: parseFloat(waterStress.toFixed(2)) 
    };
};

/**
 * APSIM Model Wrapper
 * Simulates root growth response to management
 */
export const runAPSIM = (tillage_depth: number, residue: number) => {
    // Baseline logic from prompt: {"root_growth_index": 0.85}
    let rootIndex = 0.85;

    // Deep tillage improves rooting depth initially
    if (tillage_depth > 20) rootIndex += 0.05;
    
    // High residue improves surface moisture retention for roots
    if (residue > 4000) rootIndex += 0.03;

    return { 
        root_growth_index: parseFloat(rootIndex.toFixed(2)) 
    };
};
