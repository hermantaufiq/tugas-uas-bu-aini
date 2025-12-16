/**
 * Unit Tests untuk Plant Disease Diagnosis
 * Run: npm test
 */

const { isValidImageFile, isValidFileSize } = require('../services/fileValidationService');
const fs = require('fs');
const path = require('path');

describe('FileValidationService', () => {
  // Test untuk isValidFileSize
  describe('isValidFileSize', () => {
    test('should return true for valid file size', () => {
      expect(isValidFileSize(1024, 10 * 1024 * 1024)).toBe(true);
      expect(isValidFileSize(5 * 1024 * 1024, 10 * 1024 * 1024)).toBe(true);
    });

    test('should return false for zero size', () => {
      expect(isValidFileSize(0, 10 * 1024 * 1024)).toBe(false);
    });

    test('should return false for file size exceeding limit', () => {
      expect(isValidFileSize(11 * 1024 * 1024, 10 * 1024 * 1024)).toBe(false);
    });

    test('should use default max size of 10MB', () => {
      expect(isValidFileSize(9 * 1024 * 1024)).toBe(true);
      expect(isValidFileSize(11 * 1024 * 1024)).toBe(false);
    });
  });

  // Test untuk isValidImageFile
  describe('isValidImageFile', () => {
    let testDir;

    beforeAll(() => {
      // Create test directory
      testDir = path.join(__dirname, '../test-temp');
      if (!fs.existsSync(testDir)) {
        fs.mkdirSync(testDir, { recursive: true });
      }
    });

    afterAll(() => {
      // Cleanup
      if (fs.existsSync(testDir)) {
        fs.rmSync(testDir, { recursive: true });
      }
    });

    test('should validate PNG file', () => {
      // Create fake PNG with correct magic bytes
      const pngPath = path.join(testDir, 'test.png');
      const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
      fs.writeFileSync(pngPath, pngMagic);
      
      expect(isValidImageFile(pngPath)).toBe(true);
    });

    test('should validate JPG file', () => {
      // Create fake JPG with correct magic bytes
      const jpgPath = path.join(testDir, 'test.jpg');
      const jpgMagic = Buffer.from([0xff, 0xd8, 0xff]);
      fs.writeFileSync(jpgPath, jpgMagic);
      
      expect(isValidImageFile(jpgPath)).toBe(true);
    });

    test('should validate GIF file', () => {
      // Create fake GIF with correct magic bytes
      const gifPath = path.join(testDir, 'test.gif');
      const gifMagic = Buffer.from([0x47, 0x49, 0x46]);
      fs.writeFileSync(gifPath, gifMagic);
      
      expect(isValidImageFile(gifPath)).toBe(true);
    });

    test('should reject invalid file', () => {
      // Create fake invalid file
      const invalidPath = path.join(testDir, 'test.txt');
      fs.writeFileSync(invalidPath, 'This is not an image');
      
      expect(isValidImageFile(invalidPath)).toBe(false);
    });

    test('should handle non-existent file', () => {
      expect(isValidImageFile('/non/existent/file.png')).toBe(false);
    });
  });
});

describe('RateLimiterService', () => {
  const { createRateLimiter } = require('../services/rateLimiterService');

  test('should allow requests within limit', () => {
    const limiter = createRateLimiter(3, 60000);
    const mockReq = { ip: '127.0.0.1' };
    const mockRes = { set: jest.fn() };
    let nextCalled = false;

    // First 3 requests should succeed
    for (let i = 0; i < 3; i++) {
      nextCalled = false;
      limiter(mockReq, mockRes, () => { nextCalled = true; });
      expect(nextCalled).toBe(true);
    }
  });

  test('should block requests exceeding limit', () => {
    const limiter = createRateLimiter(2, 60000);
    const mockReq = { ip: '127.0.0.2' };
    const mockRes = { 
      set: jest.fn(),
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
    let nextCalled = false;

    // First 2 requests should succeed
    for (let i = 0; i < 2; i++) {
      nextCalled = false;
      limiter(mockReq, mockRes, () => { nextCalled = true; });
      expect(nextCalled).toBe(true);
    }

    // 3rd request should be blocked
    nextCalled = false;
    limiter(mockReq, mockRes, () => { nextCalled = true; });
    expect(nextCalled).toBe(false);
    expect(mockRes.status).toHaveBeenCalledWith(429);
  });

  test('should reset counter after time window', (done) => {
    const limiter = createRateLimiter(1, 100); // 100ms window
    const mockReq = { ip: '127.0.0.3' };
    const mockRes = { 
      set: jest.fn(),
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };

    let nextCalled = false;

    // First request succeeds
    limiter(mockReq, mockRes, () => { nextCalled = true; });
    expect(nextCalled).toBe(true);

    // Second request immediately fails
    nextCalled = false;
    limiter(mockReq, mockRes, () => { nextCalled = true; });
    expect(nextCalled).toBe(false);

    // After time window, should succeed again
    setTimeout(() => {
      mockRes.status.mockClear();
      mockRes.json.mockClear();
      nextCalled = false;
      limiter(mockReq, mockRes, () => { nextCalled = true; });
      expect(nextCalled).toBe(true);
      done();
    }, 150);
  });
});

describe('LoggerService', () => {
  const logger = require('../services/loggerService');
  const fs = require('fs');
  const path = require('path');

  test('should have all log methods', () => {
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.debug).toBe('function');
  });

  test('should not throw when logging', () => {
    expect(() => {
      logger.info('Test log message');
      logger.error('Test error message', { test: true });
    }).not.toThrow();
  });
});
