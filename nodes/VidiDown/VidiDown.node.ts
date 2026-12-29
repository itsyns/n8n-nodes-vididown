import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes } from 'n8n-workflow';

const EXTRACT_OPERATIONS = ['transcript', 'notes', 'teardown'];

export class VidiDown implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'VidiDown',
    name: 'vidiDown',
    icon: { light: 'file:vididown.svg', dark: 'file:vididown.dark.svg' },
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description:
      'Get transcripts, structured notes, on-screen text and video teardowns from public Instagram, TikTok, Facebook, X and YouTube links',
    defaults: {
      name: 'VidiDown',
    },
    usableAsTool: true,
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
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
            name: 'Extract Notes',
            value: 'notes',
            action: 'Extract notes from a video',
            description: 'Get Markdown notes with timestamped chapters, flashcards and the on-screen text',
          },
          {
            name: 'Extract Transcript',
            value: 'transcript',
            action: 'Extract a transcript from a video',
            description: 'Get the spoken words as plain text and timed subtitles, plus the post details',
          },
          {
            name: 'Get Usage',
            value: 'usage',
            action: 'Get plan and credit usage',
            description: 'Check the active plan and the credits left',
          },
          {
            name: 'Save to Swipe Vault',
            value: 'saveVault',
            action: 'Save a video to the swipe vault',
            description: 'Keep a video that an earlier step prepared and get a share link',
          },
          {
            name: 'Tear Down Video',
            value: 'teardown',
            action: 'Tear down a video',
            description: 'Get the hook, shots, on-screen text, pacing data and a Markdown brief. YouTube is not supported.',
          },
        ],
        default: 'transcript',
      },
      {
        displayName: 'Video URL',
        name: 'url',
        type: 'string',
        default: '',
        required: true,
        placeholder: 'e.g. https://www.instagram.com/reel/...',
        description:
          'Public Instagram, TikTok, Facebook, Meta Ad Library, X or YouTube link, or a direct HTTPS link to a media file such as .mp4 or .mp3',
        displayOptions: {
          show: {
            operation: EXTRACT_OPERATIONS,
          },
        },
      },
      {
        displayName: 'Job ID',
        name: 'jobId',
        type: 'string',
        default: '',
        required: true,
        placeholder: 'e.g. {{ $json.job_id }}',
        description: 'The job_id an extract operation returned. It works for 30 minutes after the extraction ends.',
        displayOptions: {
          show: {
            operation: ['saveVault'],
          },
        },
      },
      {
        displayName: 'Additional Fields',
        name: 'additionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: {
          show: {
            operation: EXTRACT_OPERATIONS,
          },
        },
        options: [
          {
            displayName: 'Arabic Script',
            name: 'script',
            type: 'options',
            options: [
              { name: 'Arabic Letters', value: 'arabic' },
              { name: 'Arabizi (Latin Letters)', value: 'arabizi' },
            ],
            default: 'arabic',
            description: 'How to write Arabic speech in the transcript',
            displayOptions: {
              show: {
                '/operation': ['transcript'],
              },
            },
          },
          {
            displayName: 'Language',
            name: 'language',
            type: 'string',
            default: '',
            placeholder: 'e.g. en, fr or ar-MA',
            description:
              'Language spoken in the video. Leave it out to detect it. Arabic dialects: ar-MA, ar-DZ, ar-TN, ar-EG, ar-AE, ar-LB, ar-MSA.',
          },
          {
            displayName: 'Notes Focus',
            name: 'focus',
            type: 'string',
            default: '',
            placeholder: 'e.g. recipe and shopping list',
            description: 'What the notes should concentrate on, up to 160 characters',
            displayOptions: {
              show: {
                '/operation': ['notes'],
              },
            },
          },
          {
            displayName: 'Webhook URL',
            name: 'webhookUrl',
            type: 'string',
            default: '',
            placeholder: 'e.g. https://n8n.example.com/webhook/vididown',
            description:
              'Public HTTPS address to send the result to. The node then returns at once with status "accepted", and the signed result arrives at this address.',
          },
        ],
      },
      {
        displayName: 'Additional Fields',
        name: 'vaultFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        displayOptions: {
          show: {
            operation: ['saveVault'],
          },
        },
        options: [
          {
            displayName: 'Tags',
            name: 'tags',
            type: 'string',
            default: '',
            placeholder: 'e.g. meta-ads, competitor',
            description: 'Comma-separated tags for the saved video',
          },
        ],
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('vidiDownApi');
    const baseUrl = String(credentials.baseUrl || 'https://vididown.com').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      try {
        const operation = this.getNodeParameter('operation', i) as string;
        const options: IHttpRequestOptions = { method: 'GET', url: `${baseUrl}/api/v1/usage`, json: true };

        if (EXTRACT_OPERATIONS.includes(operation)) {
          const fields = this.getNodeParameter('additionalFields', i, {}) as IDataObject;
          const body: IDataObject = {
            url: this.getNodeParameter('url', i) as string,
            // Notes and teardowns read the speech and the on-screen text themselves, within their own price.
            // Asking for those again here would be charged separately.
            include_transcript: operation === 'transcript',
            include_notes: operation === 'notes',
            include_teardown: operation === 'teardown',
          };
          if (fields.language) body.language = fields.language;
          if (fields.script && operation === 'transcript') body.script = fields.script;
          if (fields.focus && operation === 'notes') body.notes_focus = fields.focus;
          if (fields.webhookUrl) body.webhook_url = fields.webhookUrl;
          options.method = 'POST';
          options.url = `${baseUrl}/api/v1/extract`;
          options.body = body;
          // A long video can take minutes; the server answers when the work is done.
          options.timeout = 300000;
        } else if (operation === 'saveVault') {
          const fields = this.getNodeParameter('vaultFields', i, {}) as IDataObject;
          options.method = 'POST';
          options.url = `${baseUrl}/api/v1/vault`;
          options.body = {
            job_id: this.getNodeParameter('jobId', i) as string,
            tags: (fields.tags as string) || '',
          };
        }

        const response = (await this.helpers.httpRequestWithAuthentication.call(
          this,
          'vidiDownApi',
          options,
        )) as IDataObject;
        returnData.push({ json: response ?? {}, pairedItem: { item: i } });
      } catch (error) {
        const apiError = new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
        if (this.continueOnFail()) {
          returnData.push({
            json: { error: apiError.description || apiError.message },
            pairedItem: { item: i },
          });
          continue;
        }
        throw apiError;
      }
    }

    return [returnData];
  }
}
