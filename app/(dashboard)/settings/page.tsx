import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { SettingsClient } from './settings-client';

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return <SettingsClient user={user} />;
}
