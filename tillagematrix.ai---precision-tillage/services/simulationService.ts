
import { SimulationParams, SimulationResult, TillageType, ResidueManagement, QAItem, StrawTechnique } from '../types';
import { FEEDBACK_DEFINITIONS, calculateMockResults, STRAW_DATA } from '../constants';
import { GoogleGenAI, Type } from "@google/genai";

// Helper to sanitize AI JSON output
const cleanJsonString = (text: string): string => {
    if (!text) return '{}';
    let cleaned = text.trim();
    // Remove markdown code blocks if present
    if (cleaned.startsWith('```json')) {
        cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    return cleaned;
};

// --- Advanced AI Matching Logic (Logic from Simulator.tsx integrated) ---
const findBestStrategy = (params: SimulationParams): StrawTechnique => {
    let bestMatch = STRAW_DATA[0] as StrawTechnique;
    let minScore = Number.MAX_VALUE;

    // Parse params
    const soilMoistureVal = parseFloat(params.soilMoisture.match(/(\d+\.?\d*)/)?.[0] || "20");
    const soilPHVal = parseFloat(params.soilPH.match(/(\d+\.?\d*)/)?.[0] || "7.0");
    const soilBulkVal = parseFloat(params.soilBulkDensity.match(/(\d+\.?\d*)/)?.[0] || "1.3");
    const soilNutrientsVal = params.soilNutrients.includes("High") ? 30 : params.soilNutrients.includes("Low") ? 15 : 22; // N proxy
    const strawLenVal = params.strawLength.includes("Long") ? 15 : params.strawLength.includes("Short") ? 5 : 10;

    // Dynamic Weights based on interactions
    let weights = {
        depth: 10,
        ph: 5,
        moisture: 2,
        nutrients: 2,
        straw: 1
    };

    // Interaction 1: pH & Nutrient Availability
    // If pH is extreme (>0.5 from neutral), nutrient matching becomes critical
    if (Math.abs(soilPHVal - 7.0) > 0.5) {
        weights.ph = 20;
        weights.nutrients = 15;
    }

    // Interaction 2: Moisture & Decomposition
    // If dry soil, straw management is critical to prevent N-tie up
    if (soilMoistureVal < 18.0) {
        weights.moisture = 25;
        weights.straw = 15;
    }

    STRAW_DATA.forEach((tech: any) => {
        let score = 0;
        const t = tech as StrawTechnique;

        // 1. Tillage Depth Match (Heuristic mapping from Enum)
        let targetDepth = 15;
        if (params.tillage.includes("Deep") || params.tillage.includes("Plough")) targetDepth = 25;
        if (params.tillage.includes("Shallow") || params.tillage.includes("Surface")) targetDepth = 5;
        
        const depthStr = t.Input_Tillage_Depth_cm.replace('-', ' ').replace('–', ' ');
        const depthParts = depthStr.split(' ').filter(s => s.trim() !== '').map(parseFloat);
        const avgTechDepth = depthParts.length > 1 ? (depthParts[0] + depthParts[1]) / 2 : depthParts[0] || 0;
        
        score += Math.abs(avgTechDepth - targetDepth) * weights.depth;

        // 2. pH Match
        const techPH = parseFloat(t.Input_Initial_pH);
        if (!isNaN(techPH)) score += Math.abs(techPH - soilPHVal) * weights.ph;

        // 3. Moisture Match
        const moistStr = t["Input_Soil_Moisture_%"].replace('%', '').replace('–', '-');
        const moistParts = moistStr.split('-').map(parseFloat);
        const avgTechMoist = moistParts.length > 1 ? (moistParts[0] + moistParts[1]) / 2 : moistParts[0] || 20;
        score += Math.abs(avgTechMoist - soilMoistureVal) * weights.moisture;

        // 4. Interaction Penalties
        // Decomposers in dry soil penalty
        if (t.Temporal_Mode.includes('Decomposer') && soilMoistureVal < 18.0) {
            score += 200;
        }
        
        if (score < minScore) {
            minScore = score;
            bestMatch = t;
        }
    });

    return bestMatch;
};

// Simulate the HGA (Hybrid Genetic Algorithm) finding the optimal intensity parameter
const simulateHGASolver = (params: SimulationParams) => {
    // 1. Calculate current Intensity Parameter (Xi) based on tillage depth/disturbance
    let currentXi = 0.5;
    
    // Low disturbance
    if ([TillageType.EVEN_SPREADING_STUBBLE, TillageType.NO_STUBBLE_SPREADING, TillageType.INTER_ROW_MULCHING].includes(params.tillage)) {
        currentXi = 0.2;
    } 
    // Medium disturbance
    else if ([TillageType.TOPSOIL_SHALLOW, TillageType.CONVENTIONAL_ROTARY, TillageType.SEEDBED_COLLECTION].includes(params.tillage)) {
        currentXi = 0.5;
    }
    // High disturbance
    else {
        currentXi = 0.9;
    }

    // 2. Determine Optimal Xi based on Soil Type (LPJmL 5.0 Logic Mock)
    // Clay preserves Carbon better, so it can tolerate slightly higher mixing (0.4)
    // Sandy soils lose Carbon fast, need low disturbance (0.15)
    let optimalXi = 0.5;
    if (params.soil === 'Clay Loam') optimalXi = 0.45;
    if (params.soil === 'Sandy Loam') optimalXi = 0.15;
    if (params.soil === 'Silt') optimalXi = 0.35;

    // 3. Calculate Convergence Score
    const diff = Math.abs(currentXi - optimalXi);
    const convergenceScore = Math.max(0, 100 - (diff * 100)); // Simple linear distance

    return {
        xiParameter: currentXi,
        optimalXi: optimalXi,
        convergenceScore: convergenceScore,
        iterations: Math.floor(Math.random() * 50) + 20 // Simulate generation count
    };
};

export const runSimulation = async (params: SimulationParams): Promise<SimulationResult> => {
  // Simulate network latency for "HPC" calculation
  await new Promise(resolve => setTimeout(resolve, 1500));

  const { timeSeries } = calculateMockResults(params);
  const hgaResults = simulateHGASolver(params);
  
  // Find AI Matched Strategy from 6x6 Matrix
  const matchedStrategy = findBestStrategy(params);

  // Calculate aggregates
  const totalYield = timeSeries.reduce((acc, curr) => acc + curr.yieldRice + curr.yieldWheat, 0);
  const netCarbonSequestration = timeSeries[timeSeries.length - 1].soc - timeSeries[0].soc;
  
  // Determine active feedbacks based on inputs (Categorization Logic)
  const feedbackLoops = FEEDBACK_DEFINITIONS.map(fb => {
    let active = false;
    let valueChange = 0;
    
    // Check if tillage is deep/incorporating
    const isDeep = [
        TillageType.DEEP_ROTARY, TillageType.PLOWING_BURYING, TillageType.SPIRAL_CONVEYOR,
        TillageType.UNDER_SOIL_DEEP, TillageType.DITCH_BURIAL, TillageType.TRENCH_MIXED
    ].includes(params.tillage);

    // Check if tillage is conservation/surface
    const isSurface = [
        TillageType.EVEN_SPREADING_STUBBLE, TillageType.NO_STUBBLE_SPREADING,
        TillageType.INTER_ROW_MULCHING, TillageType.SEEDBED_COLLECTION
    ].includes(params.tillage);

    if (fb.id === 'F1') {
        // Residue Incorporation: Active if not pure surface mulching
        if (!isSurface) {
             active = true;
             valueChange = isDeep ? 25 : 15;
        } else {
             active = true;
             valueChange = 5; // Surface decomposition is slower
        }
    }
    if (fb.id === 'F2') {
        // Bulk Density: Tillage alters porosity
        active = true;
        if (isDeep) {
            valueChange = 20; // High initial porosity increase
        } else if (isSurface) {
            valueChange = -5; // Gradual compaction or natural settling
        } else {
            valueChange = 10;
        }
    }
    if (fb.id === 'F3') {
        // Soil Moisture Dynamics: Affected by mulch and rainfall
        active = true;
        let moistureChange = 0;
        if (isSurface || params.residue === ResidueManagement.FILM_MULCHING) moistureChange += 15; // Mulch retains moisture
        if (isDeep) moistureChange -= 10; // Deep tillage increases evaporation
        if (params.annualRainfall > 1200) moistureChange += 20;
        else if (params.annualRainfall < 800) moistureChange -= 20;
        valueChange = moistureChange;
    }
    if (fb.id === 'F4') {
        // N Mineralization: Boosted by Decomposer, Moisture, and Temp
        active = true;
        let minChange = 0;
        if (params.residue === ResidueManagement.DECOMPOSER_AGENT) minChange += 25;
        if (params.avgTemperature > 18) minChange += 15; // Higher temp = faster mineralization
        else if (params.avgTemperature < 10) minChange -= 10;
        valueChange = minChange;
    }
    if (fb.id === 'F5') {
        // Respiration high for deep tillage, high temp, or decomposers
        active = true;
        let respChange = 0;
        if (isDeep) respChange += 20;
        if (params.residue === ResidueManagement.DECOMPOSER_AGENT) respChange += 15;
        if (params.avgTemperature > 15) respChange += Math.round((params.avgTemperature - 15) * 2); // Temp dependence
        if (isSurface) respChange -= 15; // Surface mulch reduces respiration
        valueChange = respChange;
    }
    
    return { ...fb, active, valueChange };
  });

  // Base Recommendations (Rule-based)
  const aiRecommendations = [];
  
  if (hgaResults.convergenceScore < 70) {
      aiRecommendations.push(`⚠️ HGA Optimization Alert: Your tillage intensity (ξ=${hgaResults.xiParameter}) deviates from the optimal (ξ=${hgaResults.optimalXi}) for ${params.soil}.`);
      if (hgaResults.xiParameter > hgaResults.optimalXi) {
          aiRecommendations.push("📉 Recommendation: Reduce tillage depth to minimize SOC oxidation.");
      } else {
          aiRecommendations.push("📈 Recommendation: Slight increase in mixing may improve residue decomposition without carbon penalty.");
      }
  } else {
      aiRecommendations.push("✅ HGA Solver: Strategy is near-optimal for SOC maximization in the LPJmL model.");
  }

  // Add 6x6 Matrix Insight
  if (matchedStrategy) {
      aiRecommendations.push(`🎯 Matrix Match: Closest reference model is "${matchedStrategy.Technique_Name}" (${matchedStrategy.ID}).`);
      if (matchedStrategy.Recommendation_Label.includes("Restricted")) {
          aiRecommendations.push(`⚠️ Caution: This matched strategy is marked as "Restricted" in the database.`);
      }
  }

  if (params.priority === 'CARBON' && netCarbonSequestration < 0) {
      aiRecommendations.push("⚠️ Priority Mismatch: Current strategy loses SOC. Switch to 'No-Stubble Spreading' or 'Inter-Row Mulching'.");
  }

  if (params.residue === ResidueManagement.FILM_MULCHING) {
     aiRecommendations.push("✅ Film Mulching detected: Expect improved water use efficiency (+15%) and thermal regulation.");
  }

  // --- AI Scenario Q&A Generation (XAI Context) ---
  let scenarioQA: QAItem[] = [];

  if (process.env.API_KEY) {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Act as an Explainable AI (XAI) for an agricultural digital twin.
        
        The user ran a simulation using the LPJmL-tillage coupling model with a Hybrid Genetic Algorithm (HGA) optimizer.
        
        **Simulation Context:**
        - Tillage Model: ${params.tillage}
        - Residue Mode: ${params.residue}
        - Soil Type: ${params.soil}
        - Tillage Intensity (ξ): ${hgaResults.xiParameter}
        - Optimal Intensity found by HGA (ξ): ${hgaResults.optimalXi}
        - Net SOC Change: ${netCarbonSequestration.toFixed(2)} t/ha
        - Matched Matrix Strategy: ${matchedStrategy.Technique_Name} (Sustainability Score: ${matchedStrategy.Outcome_Sustainability_Score})
        
        **Task:**
        Generate 3 Q&A pairs. 
        1. Explain *why* the HGA might have found the optimal intensity to be ${hgaResults.optimalXi}.
        2. Discuss the trade-off between the user's priority (${params.priority}) and the biophysical results.
        3. Reference the matched strategy "${matchedStrategy.Technique_Name}" and compare it to the user's choice.
        
        Return strictly JSON format: { "qa": [{ "question": "...", "answer": "..." }] }`;

        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        qa: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    question: { type: Type.STRING },
                                    answer: { type: Type.STRING }
                                },
                                required: ["question", "answer"]
                            }
                        }
                    },
                    required: ["qa"]
                }
            }
        });

        const json = JSON.parse(cleanJsonString(response.text || '{}'));
        if (json.qa && Array.isArray(json.qa)) {
            scenarioQA = json.qa;
        }

    } catch (e) {
        console.warn("AI Q&A Generation failed, falling back to mock.", e);
    }
  }

  // Fallback Mock Q&A
  if (scenarioQA.length === 0) {
      scenarioQA = [
          {
              question: "Why does the HGA recommend a different intensity?",
              answer: `The HGA optimized for maximal SOC. Your current intensity (ξ=${hgaResults.xiParameter}) is likely too high for ${params.soil}, causing rapid oxidation.`
          },
          {
              question: "How does this align with the Strategy Matrix?",
              answer: `Your configuration closely resembles ${matchedStrategy.Technique_Name} (${matchedStrategy.ID}), which typically results in a ${matchedStrategy["Outcome_SOC_Change_%"]}% SOC change.`
          },
          {
              question: "Is this strategy sustainable?",
              answer: netCarbonSequestration > 0 
                ? "Yes, positive carbon sequestration indicates a regenerative system."
                : "Likely not. Negative carbon trends suggest degrading soil health."
          }
      ];
  }

  return {
    id: Date.now().toString(),
    params,
    timeSeries,
    feedbackLoops,
    aggregateMetrics: {
        totalYield,
        avgWaterUseEfficiency: params.residue === ResidueManagement.FILM_MULCHING ? 0.95 : 0.85, 
        netCarbonSequestration
    },
    hgaData: {
        ...hgaResults,
        deltaSOC: netCarbonSequestration
    },
    aiRecommendations,
    scenarioQA,
    matchedStrategy
  };
};
