export interface PatientData {
  age: number;
  sex: number;
  cp: number;
  trestbps: number;
  chol: number;
  fbs: number;
  thalach: number;
  exang: number;
  oldpeak: number;
}

export interface PredictionResult {
  prediction: number;
  probability: number;
  risk_level: 'Low' | 'Medium' | 'High';
  factors: string[];
  recommendation: string;
}

export interface HistoryRecord extends PatientData, PredictionResult {
  id: number;
  created_at: string;
}
