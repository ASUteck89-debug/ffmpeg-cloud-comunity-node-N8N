# n8n-nodes-ffmpeg-micro

Community node for n8n that connects to the FFmpeg Micro cloud API, so you can run FFmpeg-style workflows without local Docker or local FFmpeg binaries.

## Features

- Upload Presigned URL operation
- Transcode operation
- Download operation
- Health Check operation

## Development

```bash
npm install
npm run build
```

To test locally with n8n:

```bash
n8n start
```

Then install this package as a community node in n8n.
