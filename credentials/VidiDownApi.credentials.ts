import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class VidiDownApi implements ICredentialType {
  name = 'vidiDownApi';
  displayName = 'VidiDown API';
  icon = { light: 'file:../nodes/VidiDown/vididown.svg', dark: 'file:../nodes/VidiDown/vididown.dark.svg' } as const;
  documentationUrl = 'https://vididown.com/api-docs';

  properties: INodeProperties[] = [
    {
      displayName: 'API Key',
      name: 'apiKey',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      placeholder: 'vd_live_...',
      description: 'Create an API key at https://vididown.com/account',
      required: true,
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://vididown.com',
      description: 'VidiDown API origin (default https://vididown.com)',
      required: true,
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiKey}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/api/v1/usage',
      method: 'GET',
    },
  };
}
