import type {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';

export class VidiDown implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'VidiDown AI Studio',
    name: 'vidiDown',
    icon: 'file:vididown.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description:
      'Extract transcripts (incl. Moroccan Darija & Arabizi), Video-to-Notes (Chapters & Flashcards), on-screen text OCR, FFmpeg edit telemetry, AI Video Teardowns, and Swipe Vault archives from public social links or direct HTTPS media URLs.',
    defaults: {
      name: 'VidiDown',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'vidiDownApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Extract Transcript',
            value: 'transcript',
            description: 'Extract clean TXT/SRT/Short-SRT/VTT/CSV transcript plus post metadata from a social link or direct HTTPS .mp4/.mp3/.wav URL',
          },
          {
            name: 'Extract Notes (Chapters & Flashcards)',
            value: 'notes',
            description: 'Turn any Reel, TikTok, YouTube video (captions), carousel, or direct media URL into Notion/Obsidian Markdown notes with timestamped chapters and flashcards',
          },
          {
            name: 'Video Teardown & OCR',
            value: 'teardown',
            description: 'Full multimodal teardown, on-screen text OCR, FFmpeg cut/loudness telemetry, and Markdown brief (non-YouTube)',
          },
          {
            name: 'Save Job to Swipe Vault (Optional)',
            value: 'saveVault',
            description: 'Archive a prepared job permanently with a shareable brief link (when Swipe Vault is enabled on the server)',
          },
          {
            name: 'Get Usage',
            value: 'usage',
            description: 'Check active plan tier and remaining credits',
          },
        ],
        default: 'transcript',
      },
      {
        displayName: 'Video or Direct Media URL',
        name: 'url',
        type: 'string',
        default: '',
        placeholder: 'https://www.instagram.com/reel/..., https://www.facebook.com/ads/library/?id=..., or https://cdn.example.com/clip.mp3',
        displayOptions: {
          show: {
            operation: ['transcript', 'notes', 'teardown'],
          },
        },
        required: true,
      },
      {
        displayName: 'Language Hint (Optional)',
        name: 'language',
        type: 'string',
        default: '',
        placeholder: 'en, fr, ar-MA, ar-MA-latn, ar-DZ, ar-TN, ar-EG, ar-AE, ar-LB, ar-MSA',
        displayOptions: {
          show: {
            operation: ['transcript', 'notes'],
          },
        },
      },
      {
        displayName: 'Arabic Script Mode (Optional)',
        name: 'script',
        type: 'options',
        options: [
          { name: 'Default / Auto', value: '' },
          { name: 'Arabic Script', value: 'arabic' },
          { name: 'Arabizi (Latin)', value: 'arabizi' },
        ],
        default: '',
        displayOptions: {
          show: {
            operation: ['transcript', 'notes'],
          },
        },
      },
      {
        displayName: 'Notes Focus (Optional)',
        name: 'focus',
        type: 'string',
        default: '',
        placeholder: 'recipe + shopping list, study notes, action steps...',
        displayOptions: {
          show: {
            operation: ['notes'],
          },
        },
      },
      {
        displayName: 'Async Webhook URL (Optional)',
        name: 'webhookUrl',
        type: 'string',
        default: '',
        placeholder: 'https://your-app.com/webhook (returns 202 and POSTs HMAC-signed result)',
        displayOptions: {
          show: {
            operation: ['transcript', 'notes', 'teardown'],
          },
        },
      },
      {
        displayName: 'Prepared Job ID',
        name: 'jobId',
        type: 'string',
        default: '',
        displayOptions: {
          show: {
            operation: ['saveVault'],
          },
        },
        required: true,
      },
      {
        displayName: 'Tags (Optional)',
        name: 'tags',
        type: 'string',
        default: '',
        placeholder: 'meta-ads, competitor, q4',
        displayOptions: {
          show: {
            operation: ['saveVault'],
          },
        },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const creds = await this.getCredentials('vidiDownApi');
    const baseUrl = String(creds.baseUrl || 'https://vididown.com').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter('operation', i) as string;
        let response: unknown;

        if (operation === 'transcript' || operation === 'notes' || operation === 'teardown') {
          const url = this.getNodeParameter('url', i) as string;
          const webhookUrl = this.getNodeParameter('webhookUrl', i, '') as string;
          const language = operation !== 'teardown' ? (this.getNodeParameter('language', i, '') as string) : '';
          const script = operation !== 'teardown' ? (this.getNodeParameter('script', i, '') as string) : '';
          const focus = operation === 'notes' ? (this.getNodeParameter('focus', i, '') as string) : '';
          response = await this.helpers.httpRequestWithAuthentication.call(this, 'vidiDownApi', {
            method: 'POST',
            url: `${baseUrl}/api/v1/extract`,
            body: {
              url,
              include_transcript: true,
              include_notes: operation === 'notes',
              include_ocr: operation === 'notes' || operation === 'teardown',
              include_teardown: operation === 'teardown',
              ...(language ? { language } : {}),
              ...(script ? { script } : {}),
              ...(focus ? { focus } : {}),
              ...(webhookUrl ? { webhook_url: webhookUrl } : {}),
            },
            json: true,
          });
        } else if (operation === 'saveVault') {
          const jobId = this.getNodeParameter('jobId', i) as string;
          const tags = this.getNodeParameter('tags', i, '') as string;
          response = await this.helpers.httpRequestWithAuthentication.call(this, 'vidiDownApi', {
            method: 'POST',
            url: `${baseUrl}/api/v1/vault`,
            body: { job_id: jobId, tags },
            json: true,
          });
        } else {
          response = await this.helpers.httpRequestWithAuthentication.call(this, 'vidiDownApi', {
            method: 'GET',
            url: `${baseUrl}/api/v1/usage`,
            json: true,
          });
        }

        returnData.push({
          json: (response ?? {}) as Record<string, any>,
          pairedItem: { item: i },
        });
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: { error: (error as Error).message },
            pairedItem: { item: i },
          });
          continue;
        }
        throw error;
      }
    }

    return [returnData];
  }
}
