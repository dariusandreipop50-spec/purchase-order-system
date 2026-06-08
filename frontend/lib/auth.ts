export function getUser(){ if(typeof window==='undefined') return null; return JSON.parse(localStorage.getItem('user') || 'null'); }
export function logout(){ localStorage.removeItem('accessToken'); localStorage.removeItem('user'); window.location.href='/login'; }
