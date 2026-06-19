export interface Sponsor {
  id: string;
  name: string;
  tagline: string;
  text: string;
  keywords: string;
  clicks: number;
  views: number;
  isUserCreated?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  text?: string;               // The ultimate answers
  category?: string;
  sponsorName?: string;
  sponsorTagline?: string;
  advertisementText?: string;  // The advertisement body
  adCompleted?: boolean;       // True if the commercial pause timer has finished
  originalPrompt?: string;     // Reference to what triggered this
  loading?: boolean;           // True if currently waiting for server response
}

export interface AdStats {
  totalAdsWatched: number;
  totalEurSaved: number;
  energyFundedWh: number;
  skipAttemptsBlocked: number;
}
