// LTI 1.3 Assignment and Grade Services (AGS) Client
// Handles score transmission with idempotency and clear status reporting

export interface AgsScorePayload {
  userId: string; // Opaque student ID (sub)
  scoreGiven: number;
  scoreMaximum: number;
  comment?: string;
  timestamp: string;
  activityProgress: 'Initialized' | 'Started' | 'InProgress' | 'Submitted' | 'Completed';
  gradingProgress: 'FullyGraded' | 'Pending' | 'PendingManual' | 'Failed' | 'NotReady';
}

export interface AgsSubmissionResult {
  success: boolean;
  message: string;
  statusCode?: number;
  canvasResponse?: any;
}

export class CanvasAgsClient {
  private lineItemUrl: string;
  private accessToken?: string;

  constructor(lineItemUrl: string, accessToken?: string) {
    this.lineItemUrl = lineItemUrl;
    this.accessToken = accessToken;
  }

  public async submitScore(payload: AgsScorePayload): Promise<AgsSubmissionResult> {
    if (!this.accessToken) {
      // Clear indicator when running in unconfigured or prototype mode
      return {
        success: false,
        message: 'Canvas grade submission is not configured in this prototype (No AGS OAuth2 Bearer token). Result stored internally.',
      };
    }

    try {
      const response = await fetch(`${this.lineItemUrl}/scores`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/vnd.ims.lis.v1.score+json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        return {
          success: false,
          statusCode: response.status,
          message: `Canvas AGS endpoint rejected score submission with HTTP ${response.status}`,
        };
      }

      return {
        success: true,
        statusCode: response.status,
        message: 'Score successfully transmitted to Curtin Canvas Gradebook via LTI AGS.',
      };
    } catch (err: any) {
      return {
        success: false,
        message: `Network error connecting to Canvas AGS: ${err.message}`,
      };
    }
  }
}
