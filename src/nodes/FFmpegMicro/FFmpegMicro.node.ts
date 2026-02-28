import type { IExecuteFunctions } from 'n8n-core';
import {
	NodeApiError,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';

type FFmpegOperation = 'uploadPresignedUrl' | 'transcode' | 'download' | 'healthCheck';

export class FFmpegMicro implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'FFmpeg Micro',
		name: 'ffmpegMicro',
		icon: 'file:ffmpeg.svg',
		group: ['transform'],
		version: 1,
		description: 'Cloud-based FFmpeg API for video editing and montage workflows',
		defaults: {
			name: 'FFmpeg Micro',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'ffmpegMicroApi',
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
						name: 'Upload Presigned URL',
						value: 'uploadPresignedUrl',
						description: 'Get a URL to upload input assets',
					},
					{
						name: 'Transcode',
						value: 'transcode',
						description: 'Run an FFmpeg command in the cloud',
					},
					{
						name: 'Download',
						value: 'download',
						description: 'Get output file metadata or download URL',
					},
					{
						name: 'Health Check',
						value: 'healthCheck',
						description: 'Check API availability',
					},
				],
				default: 'transcode',
			},
			{
				displayName: 'Command',
				name: 'command',
				type: 'string',
				default: '',
				required: true,
				description:
					'FFmpeg command to execute, for example: -i input.mp4 -vcodec libx264 output.mp4',
				displayOptions: {
					show: {
						operation: ['transcode'],
					},
				},
			},
			{
				displayName: 'Input URL',
				name: 'inputUrl',
				type: 'string',
				default: '',
				description: 'Cloud-hosted URL of input file (optional depending on command)',
				displayOptions: {
					show: {
						operation: ['transcode'],
					},
				},
			},
			{
				displayName: 'Output Filename',
				name: 'outputFilename',
				type: 'string',
				default: 'output.mp4',
				description: 'Expected output file name',
				displayOptions: {
					show: {
						operation: ['transcode', 'download'],
					},
				},
			},
			{
				displayName: 'Job ID',
				name: 'jobId',
				type: 'string',
				default: '',
				required: true,
				description: 'Job identifier returned from transcode operation',
				displayOptions: {
					show: {
						operation: ['download'],
					},
				},
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('ffmpegMicroApi');
		const apiKey = credentials.apiKey as string;
		const baseUrl = 'https://www.ffmpeg-micro.com/api/v1';

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as FFmpegOperation;

				let method: 'GET' | 'POST' = 'GET';
				let endpoint = '/health';
				let body: Record<string, unknown> | undefined;

				switch (operation) {
					case 'uploadPresignedUrl':
						method = 'POST';
						endpoint = '/upload/presigned-url';
						break;
					case 'transcode': {
						const command = this.getNodeParameter('command', i) as string;
						const inputUrl = this.getNodeParameter('inputUrl', i) as string;
						const outputFilename = this.getNodeParameter('outputFilename', i) as string;
						method = 'POST';
						endpoint = '/transcode';
						body = {
							command,
							inputUrl: inputUrl || undefined,
							outputFilename,
						};
						break;
					}
					case 'download': {
						const jobId = this.getNodeParameter('jobId', i) as string;
						const outputFilename = this.getNodeParameter('outputFilename', i) as string;
						endpoint = `/download/${jobId}`;
						body = { outputFilename };
						method = 'POST';
						break;
					}
					case 'healthCheck':
						endpoint = '/health';
						break;
				}

				const response = await this.helpers.httpRequest({
					method,
					url: `${baseUrl}${endpoint}`,
					headers: {
						Authorization: `Bearer ${apiKey}`,
						'Content-Type': 'application/json',
					},
					body,
					json: true,
				});

				returnData.push({
					json: {
						operation,
						response,
					},
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: items[i].json,
						error: (error as Error).message,
					});
					continue;
				}

				throw new NodeApiError(this.getNode(), error as object);
			}
		}

		return [returnData];
	}
}
