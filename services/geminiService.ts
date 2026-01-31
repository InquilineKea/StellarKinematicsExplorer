
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getStellarInsights = async (
  nyxStats: any, 
  solStats: any, 
  omegaStats: any, 
  pleiadesStats: any,
  aurigaStats: any,
  cygnusStats: any,
  helmiStats: any,
  outliers: { name: string, value: number, metric: string }[],
  noiseLevel: number, 
  metric: 'Jphi' | 'Jz' | 'Jr'
) => {
  let metricName = '';
  if (metric === 'Jphi') metricName = 'Angular Momentum (J_phi/L_z)';
  else if (metric === 'Jz') metricName = 'Vertical Action (J_z)';
  else metricName = 'Radial Action (J_R)';

  const unit = 'kpc km/s';

  const outlierText = outliers.length > 0 
    ? `OUTLIERS DETECTED in Solar Neighborhood: ${outliers.map(o => `${o.name} (${o.value.toFixed(0)})`).join(', ')}.`
    : 'No significant outliers selected.';

  const prompt = `
    Analyze stellar kinematic data for these populations:
    1. Nyx Stream (Accreted)
    2. Solar Neighborhood (Disk)
    3. Omega Centauri (Globular Cluster)
    4. Pleiades (Open Cluster)
    5. Auriga Spur (Local Arm structure)
    6. Cygnus X-1 Association (Young OB stars, distant)
    7. Helmi Stream (Archetypal Halo Stream, high vertical energy)

    Focus on ${metricName}.
    
    Stats (Mean ${unit}):
    - Nyx: ${nyxStats.trueMean.toFixed(1)}
    - Sol: ${solStats.trueMean.toFixed(1)}
    - Helmi Stream: ${helmiStats.trueMean.toFixed(1)}
    - Omega: ${omegaStats.trueMean.toFixed(1)}
    
    Observational Noise: ${(noiseLevel * 100).toFixed(0)}%

    ${outlierText}

    1. Briefly explain ${metricName}.
    2. SPECIFICALLY explain the outliers if present (Arcturus, Kapteyn's Star).
    3. Compare Nyx's values to the **Helmi Stream**. How do they differ? (Hint: Helmi usually has high J_z, Nyx is more disk-like).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "The stars are obscured by clouds. (API Error)";
  }
};
