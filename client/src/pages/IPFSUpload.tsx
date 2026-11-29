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

import { useState, useRef, useCallback } from 'react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Upload,
  FileUp,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  Loader2,
  HardDrive,
  Trash2,
} from 'lucide-react';

interface UploadedFile {
  fileName: string;
  ipfsHash: string;
  gatewayUrl: string;
  pinSize: number;
  timestamp: string;
}

const MAX_IPFS_FILE_SIZE = 25 * 1024 * 1024;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('The selected file could not be read.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const separator = dataUrl.indexOf(',');
      if (separator < 0) {
        reject(new Error('The selected file could not be encoded for upload.'));
        return;
      }
      resolve(dataUrl.slice(separator + 1));
    };
    reader.readAsDataURL(file);
  });
}

export default function IPFSUpload() {
  const { user, loading: authLoading } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isAdmin = user?.role === 'admin';

  const uploadMutation = trpc.ipfs.uploadFile.useMutation();
  const unpinMutation = trpc.ipfs.unpin.useMutation();
  const connectionQuery = trpc.ipfs.testConnection.useQuery(undefined, {
    enabled: isAdmin,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const selectFile = (file: File) => {
    if (file.size > MAX_IPFS_FILE_SIZE) {
      toast.error('File too large', {
        description: 'Maximum file size is 25MB for direct IPFS uploads.',
      });
      return;
    }
    setSelectedFile(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) selectFile(file);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) selectFile(file);
  }, []);

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('No file selected', {
        description: 'Please select a file to upload to IPFS.',
      });
      return;
    }
    if (!connectionQuery.data?.connected) {
      toast.error('Pinata is unavailable', {
        description: 'The project pinning service is not ready. Retry the connection check before uploading.',
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      const base64 = await fileToBase64(selectedFile);
      setUploadProgress(55);

      const result = await uploadMutation.mutateAsync({
        fileData: base64,
        fileName: selectedFile.name,
        mimeType: selectedFile.type || 'application/octet-stream',
      });

      setUploadProgress(100);

      toast.success('Pinata confirmed the IPFS pin', {
        description: `CID: ${result.ipfsHash.substring(0, 20)}...`,
        duration: 5000,
        action: {
          label: 'Copy CID',
          onClick: () => {
            navigator.clipboard.writeText(result.ipfsHash);
            toast.info('CID copied to clipboard');
          },
        },
      });

      // Add to uploaded files list
      setUploadedFiles((prev) => [
        {
          fileName: result.fileName,
          ipfsHash: result.ipfsHash,
          gatewayUrl: result.gatewayUrl,
          pinSize: result.pinSize,
          timestamp: result.timestamp,
        },
        ...prev,
      ]);

      // Reset state
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      toast.error('Upload failed', {
        description: error.message || 'An error occurred while uploading to IPFS.',
        duration: 6000,
      });
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 1000);
    }
  };

  const handleUnpin = async (ipfsHash: string, fileName: string) => {
    try {
      const result = await unpinMutation.mutateAsync({ ipfsHash });
      if (!result.success) throw new Error('Pinata did not confirm removal of this project pin.');
      setUploadedFiles((prev) => prev.filter((f) => f.ipfsHash !== ipfsHash));
      toast.success('Project pin removal confirmed', {
        description: `${fileName} is no longer pinned by this Streama project. Other IPFS nodes may still retain the content.`,
      });
    } catch (error: any) {
      toast.error('Unpin failed', {
        description: error.message || 'Failed to unpin file from IPFS.',
      });
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.info(`${label} copied to clipboard`);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (authLoading) {
    return <main className="flex min-h-[60vh] items-center justify-center bg-black text-white"><Loader2 className="h-7 w-7 animate-spin text-app-yellow" /></main>;
  }

  if (!isAdmin) {
    return <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center px-4 py-12 text-white"><section className="w-full rounded-2xl border border-white/10 bg-white/5 p-7"><HardDrive className="h-9 w-9 text-app-yellow" /><h1 className="mt-5 text-3xl font-bold">Direct IPFS operations are administrator-only</h1><p className="mt-3 leading-7 text-white/70">This page controls Streama’s shared Pinata project account and can create or remove project pins. Creator media should be submitted through the protected Creator Catalog workflow, where rights review and approved publication controls apply.</p><a href="/creator-catalog" className="mt-6 inline-flex rounded-xl bg-app-yellow px-4 py-2.5 font-semibold text-black">Open Creator Catalog</a></section></main>;
  }

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <HardDrive className="w-8 h-8 text-app-yellow" />
            <h1 className="text-3xl font-bold text-app-yellow">IPFS Upload</h1>
          </div>
          <p className="text-white/60">
            Upload administrator-managed files to the Streama Pinata project for IPFS pinning.
          </p>
          {/* Connection Status */}
          <div className="mt-3 flex items-center gap-2">
            {connectionQuery.isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-white/40" />
            ) : connectionQuery.data?.connected ? (
              <CheckCircle2 className="w-4 h-4 text-green-400" />
            ) : (
              <XCircle className="w-4 h-4 text-red-400" />
            )}
            <span className="text-sm text-white/50">
              {connectionQuery.isLoading ? 'Checking Pinata connection…' : connectionQuery.data?.connected ? 'Pinata ready' : connectionQuery.error ? 'Pinata connection status unavailable' : 'Pinata unavailable'}
            </span>
            {!connectionQuery.isLoading && !connectionQuery.data?.connected ? <Button type="button" variant="ghost" size="sm" onClick={() => void connectionQuery.refetch()} className="h-auto px-2 py-1 text-xs text-app-yellow">Retry</Button> : null}
          </div>
        </div>

        {/* Upload Area */}
        <div
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
            dragActive
              ? 'border-app-yellow bg-app-yellow/10 scale-[1.02]'
              : 'border-white/20 hover:border-app-yellow/50 bg-white/5'
          } ${isUploading ? 'pointer-events-none opacity-70' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {/* Loading Overlay */}
          {isUploading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-2xl z-10">
              {/* Spinning loader animation */}
              <div className="relative w-24 h-24 mb-6">
                <div className="absolute inset-0 border-4 border-app-yellow/20 rounded-full" />
                <div
                  className="absolute inset-0 border-4 border-transparent border-t-app-yellow rounded-full animate-spin"
                  style={{ animationDuration: '1s' }}
                />
                <div
                  className="absolute inset-2 border-4 border-transparent border-t-app-red rounded-full animate-spin"
                  style={{ animationDuration: '1.5s', animationDirection: 'reverse' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-app-yellow animate-pulse" />
                </div>
              </div>
              <p className="text-app-yellow font-semibold text-lg mb-2">
                Uploading to IPFS...
              </p>
              <p className="text-white/50 text-sm mb-4">
                Preparing the upload request and waiting for Pinata confirmation
              </p>
              {/* Progress bar */}
              <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-app-yellow to-app-red rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <p className="text-white/40 text-xs mt-2">Local activity indicator — not a server-reported transfer percentage</p>
            </div>
          )}

          {/* Upload content */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-app-yellow/10 flex items-center justify-center">
              <FileUp className="w-8 h-8 text-app-yellow" />
            </div>
            <div>
              <p className="text-white/80 text-lg font-medium">
                {selectedFile
                  ? selectedFile.name
                  : 'Drag & drop a file here, or click to browse'}
              </p>
              {selectedFile && (
                <p className="text-white/40 text-sm mt-1">
                  {formatFileSize(selectedFile.size)} &middot; {selectedFile.type || 'Unknown type'}
                </p>
              )}
              {!selectedFile && (
                <p className="text-white/40 text-sm mt-1">
                  Maximum direct-upload size: 25MB. The server validates the file before pinning.
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="border-white/20 text-white hover:bg-white/10"
              >
                Browse Files
              </Button>
              {selectedFile && (
                <Button
                  onClick={handleUpload}
                  disabled={isUploading || !connectionQuery.data?.connected}
                  className="bg-app-yellow text-black hover:bg-app-yellow/80 font-semibold"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload to IPFS
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelect}
            disabled={isUploading}
          />
        </div>

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="mt-10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              Files uploaded during this session ({uploadedFiles.length})
            </h2>
            <p className="mb-4 text-sm text-white/50">This on-screen list resets when the page reloads. Each listed CID was returned by Pinata after the upload request completed.</p>
            <div className="space-y-3">
              {uploadedFiles.map((file) => (
                <div
                  key={file.ipfsHash}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{file.fileName}</p>
                    <p className="text-white/40 text-sm font-mono truncate">
                      CID: {file.ipfsHash}
                    </p>
                    <p className="text-white/30 text-xs mt-1">
                      {formatFileSize(file.pinSize)} &middot;{' '}
                      {new Date(file.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(file.ipfsHash, 'CID')}
                      className="text-white/60 hover:text-white"
                      title="Copy CID"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(file.gatewayUrl, '_blank', 'noopener,noreferrer')}
                      className="text-white/60 hover:text-white"
                      title="View on IPFS Gateway"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleUnpin(file.ipfsHash, file.fileName)}
                      className="text-red-400/60 hover:text-red-400"
                      title="Remove Streama project pin"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-10 bg-white/5 border border-white/10 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-app-yellow mb-3">About IPFS Pinning</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-white/60">
            <div>
              <p className="text-white/80 font-medium mb-1">Decentralized</p>
              <p>Files are distributed across the IPFS network, ensuring no single point of failure.</p>
            </div>
            <div>
              <p className="text-white/80 font-medium mb-1">Content-Addressed</p>
              <p>Each file gets a unique CID (Content Identifier) based on its content hash.</p>
            </div>
            <div>
              <p className="text-white/80 font-medium mb-1">Permanent</p>
              <p>Pinned files remain available while at least one node retains a pin; removing Streama’s pin does not guarantee network-wide removal.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
