import { ApiProperty } from '@nestjs/swagger';

export class PhotoUploadResponseDto {
  @ApiProperty({
    description: 'Upload URL (pre-signed URL or endpoint)',
    example: 'https://storage.example.com/upload-url',
  })
  uploadUrl: string;

  @ApiProperty({
    description: 'Photo ID for tracking after upload',
    example: 'abc123-xyz456',
  })
  photoId: string;

  @ApiProperty({
    description: 'Upload method',
    example: 'PUT',
    enum: ['PUT', 'POST'],
  })
  method: string;

  @ApiProperty({
    description: 'Required headers for upload',
    example: { 'Content-Type': 'image/jpeg' },
  })
  headers?: Record<string, string>;
}

export class PhotoDto {
  @ApiProperty({
    description: 'Photo ID',
    example: 'abc123-xyz456',
  })
  id: string;

  @ApiProperty({
    description: 'Photo URL',
    example: 'https://storage.example.com/photos/abc123.jpg',
  })
  url: string;

  @ApiProperty({
    description: 'File name',
    example: 'profile-photo.jpg',
  })
  fileName: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 245678,
  })
  fileSize: number;

  @ApiProperty({
    description: 'MIME type',
    example: 'image/jpeg',
  })
  mimeType: string;

  @ApiProperty({
    description: 'Is this the primary photo',
    example: true,
  })
  isPrimary: boolean;

  @ApiProperty({
    description: 'Display order',
    example: 1,
  })
  displayOrder: number;

  @ApiProperty({
    description: 'Creation date',
    example: '2024-01-15T10:30:00Z',
  })
  createdAt: Date;
}

export class PhotoListResponseDto {
  @ApiProperty({
    description: 'List of photos',
    type: [PhotoDto],
  })
  photos: PhotoDto[];

  @ApiProperty({
    description: 'Total photo count',
    example: 4,
  })
  totalCount: number;

  @ApiProperty({
    description: 'Minimum photos required',
    example: 2,
  })
  minRequired: number;

  @ApiProperty({
    description: 'Maximum photos allowed',
    example: 6,
  })
  maxAllowed: number;
}

