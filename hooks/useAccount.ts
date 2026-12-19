import { useCallback, useRef, useState } from 'react';
import { useAlert, useAuth } from '@/template';

export function useAccount() {
 const auth = useAuth();
 const { showAlert } = useAlert();
 const [mode, setMode] = useState<'register' | 'login'>('register');
 const [email, setEmail] = useState('');
 const [password, setPassword] = useState('');
 const [confirmation, setConfirmation] = useState('');
 const [otp, setOtp] = useState('');
 const [codeSent, setCodeSent] = useState(false);
 const [error, setError] = useState('');
 const [notice, setNotice] = useState('');
 const [pending, setPending] = useState(false);
 const busy = useRef(false);
 const switchMode = useCallback((value: 'register' | 'login') => {
  if (busy.current || auth.operationLoading) return;
  setMode(value); setCodeSent(false); setOtp(''); setError(''); setNotice(''); setPassword(''); setConfirmation('');
 }, [auth.operationLoading]);
 const submit = useCallback(async () => {
  if (busy.current || auth.operationLoading) return;
  setError(''); setNotice('');
  const address = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) { setError('Informe um e-mail válido.'); return; }
  if (password.length < 6) { setError('A senha deve ter pelo menos 6 caracteres.'); return; }
  if (mode === 'register' && password !== confirmation) { setError('A confirmação deve ser igual à senha.'); return; }
  if (mode === 'register' && codeSent && !/^\d{4}$/.test(otp.trim())) { setError('Digite os 4 números enviados para seu e-mail.'); return; }
  busy.current = true; setPending(true);
  try {
   if (mode === 'login') {
    const result = await auth.signInWithPassword(address, password);
    if (result.error) throw new Error(result.error);
    if (!result.user) throw new Error('O acesso não foi confirmado. Tente novamente.');
   } else if (!codeSent) {
    const result = await auth.sendOTP(address);
    if (result.error) throw new Error(result.error);
    setEmail(address); setCodeSent(true); setNotice('Código enviado. Confira sua caixa de entrada e a pasta de spam.');
   } else {
    const result = await auth.verifyOTPAndLogin(address, otp.trim(), { password });
    if (result.error) throw new Error(result.error);
    if (!result.user) throw new Error('Não foi possível confirmar sua conta. Tente novamente.');
   }
  } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível concluir o acesso. Verifique sua conexão.'); }
  finally { busy.current = false; setPending(false); }
 }, [auth, email, password, confirmation, codeSent, otp, mode]);
 const resend = useCallback(async () => {
  if (busy.current || auth.operationLoading) return;
  busy.current = true; setPending(true); setError(''); setNotice('');
  try {
   const result = await auth.sendOTP(email.trim().toLowerCase());
   if (result.error) throw new Error(result.error);
   setNotice('Um novo código foi enviado para seu e-mail.');
  } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível reenviar o código.'); }
  finally { busy.current = false; setPending(false); }
 }, [auth, email]);
 const logout = useCallback(async () => {
  if (busy.current || auth.operationLoading) return;
  busy.current = true; setPending(true);
  try { const result = await auth.logout(); if (result.error) showAlert('Não foi possível sair', result.error); }
  catch { showAlert('Não foi possível sair', 'Verifique sua conexão e tente novamente.'); }
  finally { busy.current = false; setPending(false); }
 }, [auth, showAlert]);
 return { mode, switchMode, email, setEmail, password, setPassword, confirmation, setConfirmation, otp, setOtp, codeSent, error, notice, submit, resend, logout, user: auth.user, loading: auth.loading, pending: pending || auth.operationLoading };
}
