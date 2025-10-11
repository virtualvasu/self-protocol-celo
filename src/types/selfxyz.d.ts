declare module '@selfxyz/qrcode' {
  export interface SelfApp {
    sessionId?: string;
    endpoint?: string;
    // Add other known properties as you discover them
    [key: string]: unknown;
  }

  export class SelfAppBuilder {
    constructor(config: {
      version: number;
      appName: string;
      scope: string;
      endpoint: string;
      logoBase64: string;
      userId: string;
      endpointType: string;
      userIdType: string;
      userDefinedData: string;
      disclosures: {
        minimumAge?: number;
        excludedCountries?: string[];
        nationality?: boolean;
        gender?: boolean;
      };
    });
    build(): SelfApp;
  }

  export interface SelfQRcodeWrapperProps {
    selfApp: SelfApp;
    onSuccess: () => void;
    onError: () => void;
  }

  export const SelfQRcodeWrapper: React.FC<SelfQRcodeWrapperProps>;

  export const countries: {
    CUBA: string;
    IRAN: string;
    NORTH_KOREA: string;
    RUSSIA: string;
    [key: string]: string;
  };
}