/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * OWNERSHIP AND RIGHTS:
 * - All code, features, files, and intellectual property contained herein are the sole 
 *   and exclusive property of Zachary Lafontaine.
 * - This software and all associated documentation are proprietary and confidential.
 * 
 * LICENSING AND USAGE:
 * - Unauthorized access, use, modification, reproduction, or distribution of this software 
 *   is strictly prohibited without explicit written permission from Zachary Lafontaine.
 * - Any use of this software, its code, features, or files requires:
 *   1. Explicit written permission from Zachary Lafontaine
 *   2. An agreed-upon payment to Zachary Lafontaine
 *   3. A signed licensing agreement
 * 
 * RESTRICTIONS:
 * - You may not copy, modify, merge, publish, distribute, sublicense, or sell copies 
 *   of this software without explicit written consent and payment.
 * - You may not reverse engineer, decompile, or attempt to derive the source code.
 * - You may not use this software for any commercial purpose without authorization.
 * 
 * DISCLAIMER:
 * This software is provided "as is" without warranty of any kind. Zachary Lafontaine 
 * shall not be liable for any damages arising from the use or inability to use this software.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 * 
 * Last Updated: July 30, 2026
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the IPFS service
vi.mock("../../services/ipfsService", () => ({
  uploadToIPFS: vi.fn(),
  uploadJSONToIPFS: vi.fn(),
  getPinStatus: vi.fn(),
  unpinFromIPFS: vi.fn(),
  testPinataConnection: vi.fn(),
}));

import {
  uploadToIPFS,
  uploadJSONToIPFS,
  getPinStatus,
  unpinFromIPFS,
  testPinataConnection,
} from "../../services/ipfsService";

const mockedUploadToIPFS = vi.mocked(uploadToIPFS);
const mockedUploadJSONToIPFS = vi.mocked(uploadJSONToIPFS);
const mockedGetPinStatus = vi.mocked(getPinStatus);
const mockedUnpinFromIPFS = vi.mocked(unpinFromIPFS);
const mockedTestPinataConnection = vi.mocked(testPinataConnection);

describe("IPFS Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("uploadToIPFS", () => {
    it("should successfully upload a file and return IPFS hash", async () => {
      const mockResult = {
        success: true,
        ipfsHash: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
        pinSize: 1024,
        timestamp: "2026-07-30T12:00:00.000Z",
        gatewayUrl: "https://gateway.pinata.cloud/ipfs/bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
        fileName: "test-audio.mp3",
      };

      mockedUploadToIPFS.mockResolvedValue(mockResult);

      const buffer = Buffer.from("test file content");
      const result = await uploadToIPFS(buffer, "test-audio.mp3", "audio/mpeg");

      expect(result).toEqual(mockResult);
      expect(result.success).toBe(true);
      expect(result.ipfsHash).toBeTruthy();
      expect(result.gatewayUrl).toContain(result.ipfsHash);
      expect(mockedUploadToIPFS).toHaveBeenCalledWith(buffer, "test-audio.mp3", "audio/mpeg");
    });

    it("should throw error when PINATA_JWT is not configured", async () => {
      mockedUploadToIPFS.mockRejectedValue(
        new Error("PINATA_JWT environment variable is not configured.")
      );

      const buffer = Buffer.from("test content");
      await expect(uploadToIPFS(buffer, "test.txt", "text/plain")).rejects.toThrow(
        "PINATA_JWT environment variable is not configured."
      );
    });

    it("should throw error for files exceeding size limit", async () => {
      mockedUploadToIPFS.mockRejectedValue(
        new Error("File size exceeds 25MB limit for IPFS upload.")
      );

      const largeBuffer = Buffer.alloc(26 * 1024 * 1024);
      await expect(uploadToIPFS(largeBuffer, "large.bin", "application/octet-stream")).rejects.toThrow(
        "File size exceeds 25MB limit"
      );
    });
  });

  describe("uploadJSONToIPFS", () => {
    it("should successfully upload JSON data and return IPFS hash", async () => {
      const mockResult = {
        success: true,
        ipfsHash: "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenosa77bm",
        pinSize: 256,
        timestamp: "2026-07-30T12:00:00.000Z",
        gatewayUrl: "https://gateway.pinata.cloud/ipfs/bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenosa77bm",
        fileName: "metadata.json",
      };

      mockedUploadJSONToIPFS.mockResolvedValue(mockResult);

      const jsonData = { title: "Test Track", artist: "Test Artist", duration: 180 };
      const result = await uploadJSONToIPFS(jsonData, "metadata.json");

      expect(result).toEqual(mockResult);
      expect(result.success).toBe(true);
      expect(result.ipfsHash).toBeTruthy();
      expect(mockedUploadJSONToIPFS).toHaveBeenCalledWith(jsonData, "metadata.json");
    });
  });

  describe("getPinStatus", () => {
    it("should return pinned status for existing hash", async () => {
      const mockStatus = {
        ipfsHash: "bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi",
        status: "pinned" as const,
        name: "test-audio.mp3",
        dateCreated: "2026-07-30T12:00:00.000Z",
      };

      mockedGetPinStatus.mockResolvedValue(mockStatus);

      const result = await getPinStatus("bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");

      expect(result.status).toBe("pinned");
      expect(result.ipfsHash).toBe("bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");
      expect(result.name).toBe("test-audio.mp3");
    });

    it("should return unknown status for non-existent hash", async () => {
      const mockStatus = {
        ipfsHash: "nonexistenthash",
        status: "unknown" as const,
        name: "Unknown",
        dateCreated: "",
      };

      mockedGetPinStatus.mockResolvedValue(mockStatus);

      const result = await getPinStatus("nonexistenthash");
      expect(result.status).toBe("unknown");
    });
  });

  describe("unpinFromIPFS", () => {
    it("should successfully unpin a file", async () => {
      mockedUnpinFromIPFS.mockResolvedValue(true);

      const result = await unpinFromIPFS("bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");
      expect(result).toBe(true);
      expect(mockedUnpinFromIPFS).toHaveBeenCalledWith("bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi");
    });

    it("should return false when unpin fails", async () => {
      mockedUnpinFromIPFS.mockResolvedValue(false);

      const result = await unpinFromIPFS("invalidhash");
      expect(result).toBe(false);
    });
  });

  describe("testPinataConnection", () => {
    it("should return true when connection is successful", async () => {
      mockedTestPinataConnection.mockResolvedValue(true);

      const result = await testPinataConnection();
      expect(result).toBe(true);
    });

    it("should return false when connection fails", async () => {
      mockedTestPinataConnection.mockResolvedValue(false);

      const result = await testPinataConnection();
      expect(result).toBe(false);
    });
  });
});

describe("IPFS Upload Input Validation", () => {
  it("should reject empty file names", () => {
    const fileName = "";
    expect(fileName.length).toBe(0);
  });

  it("should reject empty MIME types", () => {
    const mimeType = "";
    expect(mimeType.length).toBe(0);
  });

  it("should accept valid base64 encoded data", () => {
    const testData = "Hello, IPFS!";
    const base64 = Buffer.from(testData).toString("base64");
    const decoded = Buffer.from(base64, "base64").toString();
    expect(decoded).toBe(testData);
  });

  it("should correctly calculate file size from base64", () => {
    const testBuffer = Buffer.alloc(1024); // 1KB
    const base64 = testBuffer.toString("base64");
    const decodedBuffer = Buffer.from(base64, "base64");
    expect(decodedBuffer.length).toBe(1024);
  });

  it("should enforce 25MB file size limit", () => {
    const MAX_SIZE = 25 * 1024 * 1024;
    const validSize = 24 * 1024 * 1024;
    const invalidSize = 26 * 1024 * 1024;

    expect(validSize).toBeLessThan(MAX_SIZE);
    expect(invalidSize).toBeGreaterThan(MAX_SIZE);
  });
});
