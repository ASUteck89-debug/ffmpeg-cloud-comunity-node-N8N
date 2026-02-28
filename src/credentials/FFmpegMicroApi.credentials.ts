import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class FFmpegMicroApi implements ICredentialType {
	name = 'ffmpegMicroApi';
	displayName = 'FFmpeg Micro API';
	documentationUrl = 'https://www.ffmpeg-micro.com';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			default: '',
			typeOptions: {
				password: true,
			},
		},
	];

	test = {
		request: {
			baseURL: 'https://www.ffmpeg-micro.com/api/v1',
			url: '/health',
			method: 'GET',
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};
}
