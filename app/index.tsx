import React from 'react';
import { AuthRouter } from '@/template';
import { WorkshopGate, WorkshopLoading } from '@/components/auth/WorkshopGate';
export default function RootPage() { return <AuthRouter loginRoute="/login" loadingComponent={WorkshopLoading}><WorkshopGate /></AuthRouter>; }
