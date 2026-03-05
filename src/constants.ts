export interface Topic {
  id: string;
  title: string;
  unit: number;
}

export interface Unit {
  id: number;
  title: string;
  topics: Topic[];
}

export const SYLLABUS: Unit[] = [
  {
    id: 1,
    title: "Unit I – Matrices",
    topics: [
      { id: "rank-of-matrix", title: "Rank of Matrix", unit: 1 },
      { id: "inverse-gauss-jordan", title: "Inverse by Gauss-Jordan", unit: 1 },
      { id: "system-equations", title: "System of Equations (Gauss Elimination, Gauss-Seidel)", unit: 1 },
    ],
  },
  {
    id: 2,
    title: "Unit II – Linear & Orthogonal Transformations",
    topics: [
      { id: "eigenvalues-eigenvectors", title: "Eigenvalues & Eigenvectors", unit: 2 },
      { id: "diagonalization", title: "Diagonalization", unit: 2 },
      { id: "cayley-hamilton", title: "Cayley-Hamilton Theorem", unit: 2 },
      { id: "quadratic-forms", title: "Quadratic Forms", unit: 2 },
    ],
  },
  {
    id: 3,
    title: "Unit III – Mean Value Theorems",
    topics: [
      { id: "rolles-theorem", title: "Rolle’s Theorem", unit: 3 },
      { id: "lagranges-theorem", title: "Lagrange’s Theorem", unit: 3 },
      { id: "cauchys-theorem", title: "Cauchy’s Theorem", unit: 3 },
      { id: "taylor-maclaurin", title: "Taylor & Maclaurin Expansions", unit: 3 },
    ],
  },
  {
    id: 4,
    title: "Unit IV – Partial Differentiation & Applications",
    topics: [
      { id: "partial-derivatives", title: "Partial Derivatives", unit: 4 },
      { id: "jacobians", title: "Jacobians", unit: 4 },
      { id: "maxima-minima", title: "Maxima & Minima", unit: 4 },
      { id: "lagrange-multipliers", title: "Lagrange Multipliers", unit: 4 },
    ],
  },
  {
    id: 5,
    title: "Unit V – Multiple Integrals",
    topics: [
      { id: "double-integrals", title: "Double Integrals", unit: 5 },
      { id: "triple-integrals", title: "Triple Integrals", unit: 5 },
      { id: "change-order-integration", title: "Change of Order of Integration", unit: 5 },
      { id: "polar-coordinates", title: "Polar Coordinates", unit: 5 },
      { id: "areas-volumes", title: "Areas & Volumes", unit: 5 },
    ],
  },
];
