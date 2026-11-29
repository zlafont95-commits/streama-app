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

import { z } from "zod";
import { adminProcedure, router } from "../_core/trpc";
import {
  uploadToIPFS,
  uploadJSONToIPFS,
  getPinStatus,
  unpinFromIPFS,
  testPinataConnection,
} from "../services/ipfsService";

export const ipfsRouter = router({
  /**
   * Upload a file to IPFS via Pinata.
   * Accepts base64-encoded file data from the client.
   */
  uploadFile: adminProcedure
    .input(
      z.object({
        fileData: z.string().describe("Base64-encoded file content"),
        fileName: z.string().min(1).describe("Original file name"),
        mimeType: z.string().min(1).describe("MIME type of the file"),
      })
    )
    .mutation(async ({ input }) => {
      const buffer = Buffer.from(input.fileData, "base64");

      // Enforce 25MB max file size
      const MAX_SIZE = 25 * 1024 * 1024;
      if (buffer.length > MAX_SIZE) {
        throw new Error("File size exceeds 25MB limit for IPFS upload.");
      }

      const result = await uploadToIPFS(buffer, input.fileName, input.mimeType);
      return result;
    }),

  /**
   * Upload JSON metadata to IPFS.
   */
  uploadJSON: adminProcedure
    .input(
      z.object({
        jsonData: z.record(z.string(), z.unknown()).describe("JSON data to upload"),
        name: z.string().min(1).describe("Name for the pinned JSON"),
      })
    )
    .mutation(async ({ input }) => {
      const result = await uploadJSONToIPFS(input.jsonData, input.name);
      return result;
    }),

  /**
   * Check the pin status of a file on IPFS.
   */
  getPinStatus: adminProcedure
    .input(
      z.object({
        ipfsHash: z.string().min(1).describe("IPFS CID/hash to check"),
      })
    )
    .query(async ({ input }) => {
      const status = await getPinStatus(input.ipfsHash);
      return status;
    }),

  /**
   * Unpin (remove) a file from IPFS.
   */
  unpin: adminProcedure
    .input(
      z.object({
        ipfsHash: z.string().min(1).describe("IPFS CID/hash to unpin"),
      })
    )
    .mutation(async ({ input }) => {
      const success = await unpinFromIPFS(input.ipfsHash);
      return { success, ipfsHash: input.ipfsHash };
    }),

  /**
   * Test the Pinata API connection.
   */
  testConnection: adminProcedure.query(async () => {
    const connected = await testPinataConnection();
    return { connected };
  }),
});
