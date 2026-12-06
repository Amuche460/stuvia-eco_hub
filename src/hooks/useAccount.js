import { useEffect, useState } from 'react';
import { syncPortalAccess } from '@/lib/portalAccount';

// The signed-in platform account (null when logged out), synced to portal records.
export default function useAccount() {
  const [state, setState] = useState({ loading: true, user: null });
  useEffect(() => {
    syncPortalAccess().then((user) => setState({ loading: false, user }));
  }, []);
  return state;
}