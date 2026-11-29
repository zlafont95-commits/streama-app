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

import { ENV } from "../_core/env";

const PINATA_API_URL = "https://api.pinata.cloud";
const PINATA_GATEWAY_URL = "https://gateway.pinata.cloud/ipfs";

export interface IPFSUploadResult {
  success: boolean;
  ipfsHash: string;
  pinSize: number;
  timestamp: string;
  gatewayUrl: string;
  fileName: string;
}

export interface IPFSPinStatus {
  ipfsHash: string;
  status: "pinned" | "unpinned" | "pinning" | "unknown";
  name: string;
  dateCreated: string;
}

/**
 * Upload a file buffer to IPFS via Pinata pinning service.
 */
export async function uploadToIPFS(
  fileBuffer: Buffer,
  fileName: string,
  mimeType: string
): Promise<IPFSUploadResult> {
  const jwt = ENV.pinataJwt;
  if (!jwt) {
    throw new Error("PINATA_JWT environment variable is not configured. Please add your Pinata API key.");
  }

  const formData = new FormData();
  const uint8 = new Uint8Array(fileBuffer);
  const blob = new Blob([uint8], { type: mimeType });
  formData.append("file", blob, fileName);

  // Add pinata metadata
  const metadata = JSON.stringify({
    name: fileName,
    keyvalues: {
      app: "streama",
      uploadedAt: new Date().toISOString(),
    },
  });
  formData.append("pinataMetadata", metadata);

  // Pin options for replication
  const options = JSON.stringify({
    cidVersion: 1,
  });
  formData.append("pinataOptions", options);

  const response = await fetch(`${PINATA_API_URL}/pinning/pinFileToIPFS`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`IPFS upload failed (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  return {
    success: true,
    ipfsHash: result.IpfsHash,
    pinSize: result.PinSize,
    timestamp: result.Timestamp,
    gatewayUrl: `${PINATA_GATEWAY_URL}/${result.IpfsHash}`,
    fileName,
  };
}

/**
 * Upload JSON data to IPFS via Pinata.
 */
export async function uploadJSONToIPFS(
  jsonData: Record<string, unknown>,
  name: string
): Promise<IPFSUploadResult> {
  const jwt = ENV.pinataJwt;
  if (!jwt) {
    throw new Error("PINATA_JWT environment variable is not configured.");
  }

  const response = await fetch(`${PINATA_API_URL}/pinning/pinJSONToIPFS`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwt}`,
    },
    body: JSON.stringify({
      pinataContent: jsonData,
      pinataMetadata: {
        name,
        keyvalues: {
          app: "streama",
          type: "json",
          uploadedAt: new Date().toISOString(),
        },
      },
      pinataOptions: {
        cidVersion: 1,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`IPFS JSON upload failed (${response.status}): ${errorText}`);
  }

  const result = await response.json();

  return {
    success: true,
    ipfsHash: result.IpfsHash,
    pinSize: result.PinSize,
    timestamp: result.Timestamp,
    gatewayUrl: `${PINATA_GATEWAY_URL}/${result.IpfsHash}`,
    fileName: name,
  };
}

/**
 * Check the pin status of a file on IPFS.
 */
export async function getPinStatus(ipfsHash: string): Promise<IPFSPinStatus> {
  const jwt = ENV.pinataJwt;
  if (!jwt) {
    throw new Error("PINATA_JWT environment variable is not configured.");
  }

  const response = await fetch(
    `${PINATA_API_URL}/data/pinList?hashContains=${ipfsHash}&status=pinned`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to get pin status (${response.status})`);
  }

  const result = await response.json();

  if (result.rows && result.rows.length > 0) {
    const pin = result.rows[0];
    return {
      ipfsHash: pin.ipfs_pin_hash,
      status: "pinned",
      name: pin.metadata?.name || "Unknown",
      dateCreated: pin.date_pinned,
    };
  }

  return {
    ipfsHash,
    status: "unknown",
    name: "Unknown",
    dateCreated: "",
  };
}

/**
 * Unpin (remove) a file from IPFS via Pinata.
 */
export async function unpinFromIPFS(ipfsHash: string): Promise<boolean> {
  const jwt = ENV.pinataJwt;
  if (!jwt) {
    throw new Error("PINATA_JWT environment variable is not configured.");
  }

  const response = await fetch(`${PINATA_API_URL}/pinning/unpin/${ipfsHash}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${jwt}`,
    },
  });

  return response.ok;
}

/**
 * Test the Pinata API connection.
 */
export async function testPinataConnection(): Promise<boolean> {
  const jwt = ENV.pinataJwt;
  if (!jwt) return false;

  try {
    const response = await fetch(`${PINATA_API_URL}/data/testAuthentication`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    });
    return response.ok;
  } catch {
    return false;
  }
}
