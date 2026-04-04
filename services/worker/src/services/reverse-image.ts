/**
 * Reverse Image Search Service
 * MVP Implementation - Mock-based
 */

export interface ImageSearchResult {
  url: string;
  title: string;
  source: string;
  firstSeen?: string;
}

export class ReverseImageSearch {
  /**
   * Search for similar images
   * MVP: Returns mock results based on URL patterns
   */
  static async search(imageUrl: string): Promise<ImageSearchResult[]> {
    // Known fake image patterns for demo
    if (imageUrl.includes('viral-hoax') || imageUrl.includes('fake-image')) {
      return [{
        url: imageUrl,
        title: 'Bekanntes manipuliertes Bild',
        source: 'Viral Hoax Database',
        firstSeen: '2023-12-01'
      }];
    }

    return [];
  }

  /**
   * Calculate simple hash from image data
   * MVP: Uses length-based hash
   */
  static calculateHash(imageData: string): string {
    let hash = 0;
    for (let i = 0; i < imageData.length; i++) {
      hash = ((hash << 5) - hash) + imageData.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16).padStart(16, '0');
  }

  /**
   * Check image against known database
   */
  static async checkDatabase(imageHash: string): Promise<{
    found: boolean;
    status: 'known_fake' | 'known_real' | 'modified' | 'unknown';
    sources: ImageSearchResult[];
  }> {
    // Mock database
    const knownFakeHashes = ['f6e5d4c3b2a1f6e5', 'a1b2c3d4e5f6a1b2'];
    
    if (knownFakeHashes.includes(imageHash)) {
      return {
        found: true,
        status: 'known_fake',
        sources: [{
          url: 'https://factcheck.org/image-database',
          title: 'Known Fake Image',
          source: 'FactCheck.org Database',
          firstSeen: '2023-01-01'
        }]
      };
    }

    return {
      found: false,
      status: 'unknown',
      sources: []
    };
  }
}
