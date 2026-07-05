export interface LoginRequest {
  login: string;
  senha: string;
}

export interface LoginResponse {
  token: string;
  expiresIn: string;
  tokenType: string;
  mfaRequired: boolean;
  mfaToken?: string | null;
}

export interface MfaSetupResponse {
  secret: string;
  otpAuthUri: string;
}

export interface RecoveryCodesResponse {
  recoveryCodes: string[];
}

export interface MfaStatusResponse {
  mfaEnabled: boolean;
  recoveryCodesRestantes: number;
}
