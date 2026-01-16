
export interface PrintSettings {
  costoBase: number;
  costoMinimo: number;
}

export interface PrintDimensions {
  ancho: string;
  alto: string;
}

export interface CalculationResult {
  areaM2: number;
  costoSugerido: number;
  costoFinal: number;
  esMinimoAplicado: boolean;
}
