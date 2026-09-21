import React from 'react';
import { getCurrentUser } from '@/lib/auth/session';
import { SearchClient } from './search-client';

export default async function SearchPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  return <SearchClient />;
}
