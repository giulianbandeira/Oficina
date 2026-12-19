import { useCallback, useState } from 'react';
import { useAuth } from '@/template';
import { useWorkshop } from '@/hooks/useWorkshop';
import { Company } from '@/services/workshop';

export function useCompanySetup() {
 const { user, loading } = useAuth();
 const workshop = useWorkshop();
 const [values, setValues] = useState<Company>({ name: '', document: '', phone: '', address: '' });
 const [error, setError] = useState('');
 const set = useCallback((key: keyof Company, value: string) => { setValues(previous => ({ ...previous, [key]: value })); setError(''); }, []);
 const submit = useCallback(async () => {
  if (workshop.saving) return;
  setError('');
  try { await workshop.createCompany(values); }
  catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível cadastrar sua empresa.'); }
 }, [values, workshop]);
 return { ...workshop, user, authLoading: loading, values, set, submit, error };
}
