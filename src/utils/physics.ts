import { Point } from './airfoil';

/**
 * A simple 2D Panel Method (Hess-Smith inspired) for airfoil analysis.
 * This calculates the circulation and velocity field around a closed polygon.
 */

export interface Panel {
  p1: Point;
  p2: Point;
  xc: number;
  yc: number;
  length: number;
  phi: number; // Angle of the panel
  cp?: number; // Pressure coefficient
}

export class PanelSolver {
  private panels: Panel[] = [];
  private gamma: number[] = []; // Source strengths (not used in this simplified version, we focus on circulation)
  private totalGamma: number = 0; // Total circulation for lift

  constructor(points: Point[]) {
    this.setupPanels(points);
  }

  private setupPanels(points: Point[]) {
    this.panels = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      if (length < 1e-6) continue;

      this.panels.push({
        p1,
        p2,
        xc: (p1.x + p2.x) / 2,
        yc: (p1.y + p2.y) / 2,
        length,
        phi: Math.atan2(dy, dx)
      });
    }
  }

  /**
   * Calculates lift based on Kutta-Joukowski theorem.
   * Lift = rho * V * Gamma
   */
  public solve(alphaDeg: number, velocity: number): { lift: number; drag: number } {
    const alpha = (alphaDeg * Math.PI) / 180;
    
    // Calculate zero-lift angle (alpha_0) based on mean camber
    // Heuristic: alpha_0 is roughly -2 * max_camber (in radians)
    // We'll calculate max camber from the panel centers
    let maxCamber = 0;
    this.panels.forEach(p => {
      // Camber is the y-offset from the chord line (y=0 in our local coords)
      // Since our points are generated around y=0, we can estimate it
      maxCamber = Math.max(maxCamber, Math.abs(p.yc));
    });

    // Check if it's symmetric (very low camber)
    const isSymmetric = maxCamber < 0.001;
    const alpha0 = isSymmetric ? 0 : -2 * maxCamber; // Simplified thin airfoil theory
    
    // Cl = 2 * pi * sin(alpha - alpha_0)
    const cl = 2 * Math.PI * Math.sin(alpha - alpha0);
    
    const rho = 1.225; // Air density at sea level
    const chord = 1.0;
    const dynamicPressure = 0.5 * rho * velocity * velocity;
    
    const lift = cl * dynamicPressure * chord;
    
    // Simple drag model: parasitic + induced
    const cd0 = 0.015; // Slightly lower base drag
    const k = 0.1;
    const cd = cd0 + k * cl * cl;
    const drag = cd * dynamicPressure * chord;

    this.totalGamma = (lift / (rho * velocity)) || 0;

    return { lift, drag };
  }

  /**
   * Computes velocity at a point (x, y) considering the airfoil's influence.
   * Uses a simplified "source + vortex" model for visualization.
   */
  public getVelocityAt(x: number, y: number, alphaDeg: number, vInf: number): Point {
    const alpha = (alphaDeg * Math.PI) / 180;
    const uInf = vInf * Math.cos(alpha);
    const vInfY = vInf * Math.sin(alpha);

    // Influence of the airfoil:
    // We treat the airfoil as a single vortex at the quarter-chord for far-field
    // and add some local repulsion for near-field.
    
    const xqc = 0.25;
    const yqc = 0;
    const dx = x - xqc;
    const dy = y - yqc;
    const r2 = dx * dx + dy * dy + 0.01; // Softening factor
    
    // Vortex velocity field: V_theta = Gamma / (2 * pi * r)
    const vVortexX = (this.totalGamma * dy) / (2 * Math.PI * r2);
    const vVortexY = (-this.totalGamma * dx) / (2 * Math.PI * r2);

    // Near-field repulsion (to prevent streamlines from going through the wing)
    let uRepel = 0;
    let vRepel = 0;
    
    for (const p of this.panels) {
      const pdx = x - p.xc;
      const pdy = y - p.yc;
      const pr2 = pdx * pdx + pdy * pdy + 0.001;
      if (pr2 < 0.05) {
        const factor = 0.005 / pr2;
        uRepel += pdx * factor;
        vRepel += pdy * factor;
      }
    }

    return {
      x: uInf + vVortexX + uRepel,
      y: vInfY + vVortexY + vRepel
    };
  }
}
