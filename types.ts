
export interface StarData {
  id: number;
  name?: string; // Real designation (e.g., "Arcturus", "Gaia DR3 123...")
  lzTrue: number; 
  lzObserved: number;
  jzTrue: number; // Vertical Action
  jzObserved: number;
  jrTrue: number; // Radial Action
  jrObserved: number;
  velocityTrue: number;
  velocityObserved: number;
  distance: number; // kpc
  source: 'Nyx' | 'Sol' | 'Omega Centauri' | 'Pleiades' | 'Auriga Spur' | 'Cygnus X-1' | 'Helmi Stream';
  uncertainty: number; // Percent error based on distance
  isVisible: boolean; // Bias check
}

export interface DistributionBin {
  bin: number;
  nyxObserved: number;
  nyxTrue: number;
  solObserved: number;
}
