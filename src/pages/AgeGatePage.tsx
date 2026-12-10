import { useNavigate, useSearchParams } from 'react-router-dom';
import { PrivateRoomThreshold } from '@/design/PrivateRoomThreshold';
import { persistAgeVerification } from '@/lib/ageGate';

export function AgeGatePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') === 'creator' ? 'creator' : 'client';

  return (
    <PrivateRoomThreshold
      onConfirm={() => {
        persistAgeVerification();
        navigate(role === 'creator' ? '/registo?role=creator' : '/entrar');
      }}
    />
  );
}
