/**
 * PROPRIETARY AND CONFIDENTIAL
 * 
 * This file is part of MusicStream (Streama) - a proprietary music streaming platform.
 * 
 * Copyright © 2026 Zachary Lafontaine. All rights reserved.
 * 
 * For licensing inquiries, contact: zlafont95@gmail.com
 */

export interface LicenseTemplate {
  id: string;
  name: string;
  description: string;
  tier: 'personal' | 'commercial' | 'enterprise' | 'developer';
  maxInstances: number;
  expiresInDays: number;
  price: number;
  features: string[];
  color: string;
  icon: string;
}

export const LICENSE_TEMPLATES: LicenseTemplate[] = [
  {
    id: 'personal',
    name: 'Personal',
    description: 'For individual users and hobbyists',
    tier: 'personal',
    maxInstances: 1,
    expiresInDays: 365,
    price: 0,
    features: [
      'Single device activation',
      '1 year validity',
      'Standard support',
      'Access to all features',
      'Auto-renewal available',
    ],
    color: 'bg-blue-500',
    icon: '👤',
  },
  {
    id: 'commercial',
    name: 'Commercial',
    description: 'For small businesses and teams',
    tier: 'commercial',
    maxInstances: 5,
    expiresInDays: 365,
    price: 99,
    features: [
      'Up to 5 device activations',
      '1 year validity',
      'Priority email support',
      'Advanced analytics',
      'Team management',
      'Custom branding options',
      'API access',
    ],
    color: 'bg-purple-500',
    icon: '🏢',
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations and enterprises',
    tier: 'enterprise',
    maxInstances: 100,
    expiresInDays: 365,
    price: 999,
    features: [
      'Up to 100 device activations',
      '1 year validity',
      '24/7 dedicated support',
      'Advanced analytics & reporting',
      'Team management (unlimited users)',
      'Custom branding & white-label',
      'Full API access',
      'SSO/SAML integration',
      'Custom SLA',
      'On-premise deployment option',
    ],
    color: 'bg-red-500',
    icon: '🏛️',
  },
  {
    id: 'developer',
    name: 'Developer',
    description: 'For developers and integrators',
    tier: 'developer',
    maxInstances: 10,
    expiresInDays: 180,
    price: 49,
    features: [
      'Up to 10 device activations',
      '6 months validity',
      'Developer documentation',
      'API sandbox environment',
      'Webhook support',
      'Community forum access',
      'SDK access (all languages)',
      'Testing tools & utilities',
    ],
    color: 'bg-green-500',
    icon: '👨‍💻',
  },
];

export function getTemplateById(id: string): LicenseTemplate | undefined {
  return LICENSE_TEMPLATES.find((t) => t.id === id);
}

export function getTemplateByTier(tier: string): LicenseTemplate | undefined {
  return LICENSE_TEMPLATES.find((t) => t.tier === tier);
}

export function getAllTemplates(): LicenseTemplate[] {
  return LICENSE_TEMPLATES;
}

export function getTemplatePrice(tier: string): number {
  const template = getTemplateByTier(tier);
  return template?.price || 0;
}

export function getTemplateFeatures(tier: string): string[] {
  const template = getTemplateByTier(tier);
  return template?.features || [];
}
