export interface Point {
  x: number;
  y: number;
}

/**
 * Generates coordinates for a NACA 4-digit airfoil.
 * @param naca 4-digit string (e.g., "2412")
 * @param numPoints Number of points to generate
 */
export function generateNACA4(naca: string, numPoints: number = 100): Point[] {
  const m = parseInt(naca[0]) / 100; // Max camber
  const p = parseInt(naca[1]) / 10;  // Position of max camber
  const t = parseInt(naca.substring(2)) / 100; // Thickness

  const points: Point[] = [];
  const upper: Point[] = [];
  const lower: Point[] = [];

  for (let i = 0; i <= numPoints; i++) {
    const x = i / numPoints;
    
    // Thickness distribution
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x - 0.3516 * Math.pow(x, 2) + 0.2843 * Math.pow(x, 3) - 0.1015 * Math.pow(x, 4));

    let yc = 0;
    let dycdx = 0;

    if (p > 0) {
      if (x <= p) {
        yc = (m / Math.pow(p, 2)) * (2 * p * x - Math.pow(x, 2));
        dycdx = (2 * m / Math.pow(p, 2)) * (p - x);
      } else {
        yc = (m / Math.pow(1 - p, 2)) * ((1 - 2 * p) + 2 * p * x - Math.pow(x, 2));
        dycdx = (2 * m / Math.pow(1 - p, 2)) * (p - x);
      }
    }

    const theta = Math.atan(dycdx);
    
    upper.push({
      x: x - yt * Math.sin(theta),
      y: yc + yt * Math.cos(theta)
    });
    
    lower.push({
      x: x + yt * Math.sin(theta),
      y: yc - yt * Math.cos(theta)
    });
  }

  // Combine points: trailing edge to leading edge (upper) then leading edge to trailing edge (lower)
  return [...upper.reverse(), ...lower.slice(1)];
}

/**
 * Generates coordinates for a Kline-Fogelman (KF) step airfoil.
 * Simplified KF-2 (step on top) or KF-3 (step on top and bottom).
 */
export function generateKF(type: 'KF-1' | 'KF-2' | 'KF-3' | 'KF-4', thickness: number = 0.09, stepPos: number = 0.5): Point[] {
  const points: Point[] = [];
  
  // Basic wedge/flat plate with steps
  // We'll model it as a series of segments
  
  if (type === 'KF-2') {
    // Step on top
    points.push({ x: 1, y: 0 }); // TE
    points.push({ x: stepPos, y: 0 }); // Bottom flat
    points.push({ x: 0, y: 0 }); // LE
    points.push({ x: 0, y: thickness }); // LE thickness
    points.push({ x: stepPos, y: thickness }); // Top before step
    points.push({ x: stepPos, y: thickness / 2 }); // The step down
    points.push({ x: 1, y: 0 }); // Back to TE
  } else if (type === 'KF-3') {
    // Step on top and bottom
    points.push({ x: 1, y: 0 });
    points.push({ x: stepPos, y: -thickness / 2 });
    points.push({ x: stepPos, y: -thickness });
    points.push({ x: 0, y: 0 });
    points.push({ x: 0, y: thickness });
    points.push({ x: stepPos, y: thickness });
    points.push({ x: stepPos, y: thickness / 2 });
    points.push({ x: 1, y: 0 });
  } else {
    // Default flat plate for others or simple KF-1
    points.push({ x: 1, y: 0 });
    points.push({ x: 0, y: 0 });
    points.push({ x: 0, y: thickness });
    points.push({ x: 1, y: thickness });
    points.push({ x: 1, y: 0 });
  }

  return points;
}
